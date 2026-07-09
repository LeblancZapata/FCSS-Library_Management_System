/*===== FCSS Library — Shared UI behaviors for Students and Librarians ===== */

/* ----- Header "Hi, <name>" greeting ----- */
function renderWelcomeName() {
  if (typeof currentSession === "undefined" || !currentSession) return;
  const welcomeEl = document.getElementById("welcomeName");
  const account = findAccount(currentSession.username);
  if (welcomeEl && account) {
    welcomeEl.textContent = `Hi, ${account.fullName.split(" ")[0]}`;
  }
}
renderWelcomeName();

/*---- send librarians to their own dashboard when they click "Home"----- */
const navHomeItem = document.getElementById("navHome");
if (navHomeItem && typeof getSession === "function") {
  const s = getSession();
  if (s && s.role === "librarian") {
    const link = navHomeItem.querySelector("a");
    if (link) {
      link.setAttribute("href", "librarian.html");
      link.textContent = "Dashboard";
    }
  }
}

/*-----Logout----- */
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    logout(); //from auth.js
  });
}

/*----- LOGIN PAGE — Show / hide password text ----*/
const toggleBtn = document.getElementById("togglePassword");
const passwordInput = document.getElementById("password");
if (toggleBtn && passwordInput) {
  toggleBtn.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    toggleBtn.innerHTML = isHidden
      ? '<i class="fa-solid fa-eye-slash"></i>'
      : '<i class="fa-solid fa-eye"></i>';
  });
}

/*-----LOGIN PAGE — "No Account?" modal-----*/
const noAccountLink = document.getElementById("noAccountLink");
const noAccountModal = document.getElementById("noAccountModal");
const closeModalBtn = document.getElementById("closeNoAccountModal");
if (noAccountLink && noAccountModal && closeModalBtn) {
  noAccountLink.addEventListener("click", (e) => {
    e.preventDefault();
    noAccountModal.style.display = "block";
  });
  closeModalBtn.addEventListener("click", () => {
    noAccountModal.style.display = "none";
  });
}

/*----- LOGIN PAGE — "Forgot Password?" modal-----*/
const forgotPasswordLink = document.getElementById("forgotPasswordLink");
const forgotPasswordModal = document.getElementById("forgotPasswordModal");
const closeForgotPasswordBtn = document.getElementById(
  "closeForgotPasswordModal",
);
if (forgotPasswordLink && forgotPasswordModal && closeForgotPasswordBtn) {
  forgotPasswordLink.addEventListener("click", (e) => {
    e.preventDefault();
    forgotPasswordModal.style.display = "block";
  });
  closeForgotPasswordBtn.addEventListener("click", () => {
    forgotPasswordModal.style.display = "none";
  });
}

/* ----- LOGIN PAGE — Login form ------ */
const loginForm = document.getElementById("login-form");
const errorMessage = document.getElementById("errorMessage");
if (loginForm && passwordInput) {
  //If someone is already signed in and lands on the login page, send them straight to their dashboard instead of showing the form again.
  const existingSession =
    typeof getSession === "function" ? getSession() : null;
  if (existingSession) {
    window.location.href =
      existingSession.role === "librarian" ? "librarian.html" : "index.html";
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value.trim();
    const password = passwordInput.value.trim();

    if (username.length === 0 || password.length === 0) {
      if (errorMessage) {
        errorMessage.textContent = "Please fill in both fields.";
        errorMessage.style.display = "block";
      }
      return;
    }
    const result = login(username, password); // from auth.js
    if (!result.ok) {
      if (errorMessage) {
        errorMessage.textContent = result.reason;
        errorMessage.style.display = "block";
      }
      return;
    }

    window.location.href =
      result.session.role === "librarian" ? "librarian.html" : "index.html";
  });
}

/* -----CATALOG PAGE — Filter tab switching-----*/
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const targetId = a.getAttribute("href");
    if (targetId.length > 1) {
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  });
});
