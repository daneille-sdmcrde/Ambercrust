// ===== Mobile menu =====


// Grab the Menu button and the nav it opens

var menuButton = document.getElementById("menu-button");
var mainNav = document.getElementById("main-nav");


// Hide the phone menu again

function closeMenu() {
  mainNav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}

// Only run if both elements exist on the page

if (menuButton && mainNav) {

  // Tap the button: open or close the menu

  menuButton.addEventListener("click", function () {
    var isOpen = mainNav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

// Tapping any link closes the menu, so it doesn't cover the section you jumped to

  var navLinks = mainNav.querySelectorAll("a");
  for (var i = 0; i < navLinks.length; i++) {
    navLinks[i].addEventListener("click", closeMenu);
  }

  // Resizing to desktop width resets the menu

  window.addEventListener("resize", function () {
    if (window.innerWidth > 700) {
      closeMenu();
    }
  });

 // Esc key also closes it

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

    // ===== Highlight the nav link of the section on screen =====

    // Pair each nav link with the section it points to (skipping the CTA button)

  var pageLinks = mainNav.querySelectorAll("a:not(.nav-cta)");
  var pageSections = [];

  for (var j = 0; j < pageLinks.length; j++) {
    var target = document.querySelector(pageLinks[j].getAttribute("href"));
    if (target) {
      pageSections.push({ link: pageLinks[j], section: target });
    }
  }

  // Find the last section that has scrolled past the top, mark its link active

  function highlightActiveLink() {
    var position = window.scrollY + 120;  // offset so it switches a bit early
    var current = null;

    for (var a = 0; a < pageSections.length; a++) {
      if (pageSections[a].section.offsetTop <= position) {
        current = pageSections[a].link;
      }
    }

    // Clear old highlight first

    for (var b = 0; b < pageSections.length; b++) {
      pageSections[b].link.classList.remove("active");
    }

    if (current) {
      current.classList.add("active");
    }
  }

 // Update while scrolling, and once on load

  window.addEventListener("scroll", highlightActiveLink);
  highlightActiveLink();
}


  // ===== Feedback form =====

  // Grab the form pieces and keep all reviews in one list


var feedbackForm = document.getElementById("feedback-form");
var feedbackMessage = document.getElementById("feedback-message");
var feedbackList = document.getElementById("feedback-list");
var ratingSummary = document.getElementById("rating-summary");
var allFeedback = [];


  // Only run if the form exists on the page
if (feedbackForm && feedbackMessage && feedbackList && ratingSummary) {

  // Bring back reviews saved from earlier visits and show them
  allFeedback = loadFeedback();

  for (var k = 0; k < allFeedback.length; k++) {
    showFeedback(allFeedback[k]);
  }
  updateSummary();

  // On submit: check the fields, then save and display the new review

  feedbackForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var name = document.getElementById("fb-name").value.trim();
    var rating = document.getElementById("fb-rating").value;
    var comment = document.getElementById("fb-comment").value.trim();


    // Anything empty? Show an error and stop
    if (name === "" || rating === "" || comment === "") {
      showMessage(feedbackMessage, "Please enter your name, a rating, and a comment.", "error");
      return;
    }

    // Add the review, store it, and refresh the list and average

    var entry = { name: name, rating: Number(rating), comment: comment };
    allFeedback.push(entry);
    saveFeedback();
    showFeedback(entry);
    updateSummary();

    showMessage(feedbackMessage, "Thank you for your feedback!", "success");
    feedbackForm.reset();
  });
}
  // Read saved reviews from the browser (empty list if none or if storage fails)

function loadFeedback() {
  try {
    var saved = localStorage.getItem("ambercrustFeedback");
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    return [];
  }
  return [];
}

  // Write the reviews to the browser; fail quietly if storage is blocked
function saveFeedback() {
  try {
    localStorage.setItem("ambercrustFeedback", JSON.stringify(allFeedback));
  } catch (error) {
    return;
  }
}

  // Build one review on the page, newest on top

function showFeedback(entry) {
  var item = document.createElement("div");
  item.className = "feedback-item";

  var title = document.createElement("strong");
  title.textContent = entry.name + " - " + entry.rating + " / 5";

  var text = document.createElement("p");
  text.textContent = entry.comment; // textContent keeps typed HTML from running

  item.appendChild(title);
  item.appendChild(text);
  feedbackList.insertBefore(item, feedbackList.firstChild);
}

  // Work out the average rating and show the review count
function updateSummary() {
  if (allFeedback.length === 0) {
    ratingSummary.textContent = "No ratings yet. Be the first to leave one.";
    return;
  }

  var total = 0;
  for (var i = 0; i < allFeedback.length; i++) {
    total = total + allFeedback[i].rating;
  }

  var average = total / allFeedback.length;
  ratingSummary.textContent =
    "Average rating: " + average.toFixed(1) + " / 5 (" + allFeedback.length + " review" +
    (allFeedback.length === 1 ? "" : "s") + ")";
}

// Show a short message in the given element; type is "error" or "success" for the color

function showMessage(element, text, type) {
  element.textContent = text;
  element.className = "form-message " + type;
}