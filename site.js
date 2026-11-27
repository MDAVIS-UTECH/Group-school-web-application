/*
  Morant Bay High School public website interactions.
*/
"use strict";
document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      alert("Thank you for contacting Morant Bay High School. This demonstration form does not send email.");
      form.reset();
    });
  }
});
