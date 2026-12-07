/* ==========================================================
   StarBizz - script.js
   Shared script for all pages.
   - Footer year
   - Mobile navigation menu
   - Form validation (contact, sign in, sign up)
   ========================================================== */

(function () {
  "use strict";

  /* ---------- Helpers ---------- */
  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function setMessage(el, text, type) {
    if (!el) return;
    el.textContent = text;
    el.className = "form-message" + (type ? " " + type : "");
  }

  function markInvalid(field, isInvalid) {
    field.setAttribute("aria-invalid", isInvalid ? "true" : "false");
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- Mobile navigation ---------- */
  var nav = $(".nav");
  var navList = nav ? $("ul", nav) : null;

  if (nav && navList) {
    nav.classList.add("has-js-nav");
    navList.id = navList.id || "nav-menu";

    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "nav-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", navList.id);
    toggle.setAttribute("aria-label", "Toggle navigation menu");
    toggle.innerHTML = '<span class="nav-toggle-bar"></span>' +
                       '<span class="nav-toggle-bar"></span>' +
                       '<span class="nav-toggle-bar"></span>';
    nav.insertBefore(toggle, navList);

    var setMenu = function (open) {
      navList.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };

    toggle.addEventListener("click", function () {
      setMenu(!navList.classList.contains("open"));
    });

    // Close after choosing a link
    navList.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    // Close with Escape
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navList.classList.contains("open")) {
        setMenu(false);
        toggle.focus();
      }
    });

    // Reset when returning to a wide screen
    window.addEventListener("resize", function () {
      if (window.innerWidth > 800) setMenu(false);
    });
  }

  /* ---------- Form validation ---------- */
  var PHONE_PATTERN = /^[+\d\s()\-]{7,20}$/;

  var REQUIRED_MESSAGES = {
    name: "Please enter your full name.",
    fullname: "Please enter your full name.",
    email: "Please enter a valid email address.",
    subject: "Please choose a subject.",
    message: "Please write a message.",
    password: "Please enter your password.",
    "account-type": "Please choose an account type.",
    "confirm-password": "Please confirm your password.",
    agree: "You must agree to the Terms and Privacy Policy."
  };

  // Returns { field, message } for the first problem, or null if valid.
  function findProblem(form) {
    var fields = Array.prototype.slice.call(form.elements);

    for (var i = 0; i < fields.length; i++) {
      var field = fields[i];
      if (!field.name || field.type === "submit" || field.type === "button") continue;

      markInvalid(field, false);
      var value = field.type === "checkbox" ? field.checked : field.value.trim();

      if (field.required && !value) {
        return { field: field, message: REQUIRED_MESSAGES[field.id] || "Please fill in this field." };
      }

      if (field.type === "email" && value && field.validity.typeMismatch) {
        return { field: field, message: "Please enter a valid email address." };
      }

      if (field.type === "tel" && value && !PHONE_PATTERN.test(value)) {
        return { field: field, message: "Please enter a valid phone number." };
      }
    }

    // Extra rules for the sign-up form
    if (form.id === "signup-form") {
      var password = form.elements.password;
      var confirm = form.elements.confirm_password;

      if (password.value.length < 8) {
        return { field: password, message: "Your password must be at least 8 characters." };
      }
      if (password.value !== confirm.value) {
        return { field: confirm, message: "The passwords do not match." };
      }
    }

    return null;
  }

  // Sends the form to its action URL, or runs in demo mode when no server is set.
  function submitForm(form, messages) {
    var action = form.getAttribute("action");
    var hasServer = action && action !== "#";
    var messageEl = $("#form-message", form);
    var button = $("button[type='submit']", form);

    if (!hasServer) {
      // Demo mode: no backend connected yet.
      setMessage(messageEl, messages.demo, "success");
      return;
    }

    if (button) button.disabled = true;
    setMessage(messageEl, "Please wait...", "");

    fetch(action, { method: form.method || "POST", body: new FormData(form) })
      .then(function (response) {
        if (!response.ok) throw new Error("Request failed");
        setMessage(messageEl, messages.success, "success");
        form.reset();
      })
      .catch(function () {
        setMessage(messageEl, "Something went wrong. Please try again.", "error");
      })
      .then(function () {
        if (button) button.disabled = false;
      });
  }

  function attachForm(id, messages) {
    var form = document.getElementById(id);
    if (!form) return;

    var messageEl = $("#form-message", form);

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var problem = findProblem(form);
      if (problem) {
        markInvalid(problem.field, true);
        setMessage(messageEl, problem.message, "error");
        problem.field.focus();
        return;
      }

      submitForm(form, messages);
    });

    // Clear the error state as the user fixes a field
    form.addEventListener("input", function (event) {
      markInvalid(event.target, false);
      if (messageEl && messageEl.classList.contains("error")) {
        setMessage(messageEl, "", "");
      }
    });
  }

  attachForm("contact-form", {
    success: "Thank you. Your message has been sent and we will reply soon.",
    demo: "Your message looks good. It is not sent yet because no server is connected."
  });

  attachForm("signin-form", {
    success: "Signed in successfully.",
    demo: "Your details look good. Sign in is not available yet because no server is connected."
  });

  attachForm("signup-form", {
    success: "Your account has been created. You can now sign in.",
    demo: "Your details look good. Accounts cannot be created yet because no server is connected."
  });

  /* ---------- Forgot password ---------- */
  var forgot = $(".forgot");
  var signinForm = document.getElementById("signin-form");

  if (forgot && signinForm) {
    forgot.addEventListener("click", function (event) {
      event.preventDefault();
      var email = signinForm.elements.email;
      var messageEl = $("#form-message", signinForm);

      if (!email.value.trim() || email.validity.typeMismatch) {
        markInvalid(email, true);
        setMessage(messageEl, "Enter your email address first, then choose Forgot password.", "error");
        email.focus();
        return;
      }

      setMessage(messageEl, "Password reset is not available yet because no server is connected.", "");
    });
  }
})();
