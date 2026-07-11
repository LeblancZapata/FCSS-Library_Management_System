/*===== FCSS Library — Shared UI behaviors for Students and Librarians ===== */

/* ----- Header "Hi, <name>" greeting ----- */
function renderWelcomeName() {
  if (typeof currentSession === "undefined" || !currentSession) return;
  const welcomeEl = document.getElementById("welcomeName");
  const account = findAccount(currentSession.username);
  if (welcomeEl && account) {
    welcomeEl.textContent = `Hi, ${account.fullName.split(" ")[0]}`;
  }
  const welcomeMobileEl = document.querySelector(".welcome-name-mobile");
  if (welcomeMobileEl && account) {
    welcomeMobileEl.textContent = `Hi, ${account.fullName.split(" ")[0]}`;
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
  const eyeIcon = `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"></path>
      <circle cx="12" cy="12" r="3"></circle>
    </svg>`;
  const eyeSlashIcon = `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3 3l18 18"></path>
      <path d="M10.6 10.6A3 3 0 0 0 13.4 13.4"></path>
      <path d="M9.88 5.08A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a13.96 13.96 0 0 1-2.94 3.64"></path>
      <path d="M6.61 6.61A13.94 13.94 0 0 0 2 12s3.5 7 10 7a9.8 9.8 0 0 0 4.39-1.01"></path>
    </svg>`;

  toggleBtn.addEventListener("click", () => {
    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    toggleBtn.innerHTML = isHidden ? eyeSlashIcon : eyeIcon;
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

/* -----Smooth scroll for in-page anchor links-----*/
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

/*----- Mobile hamburger menu toggle -----*/
const mobileMenuToggle = document.getElementById("mobileMenuToggle");
const mobileNavPanel = document.querySelector(".mobile-nav-panel");
if (mobileMenuToggle && mobileNavPanel) {
  mobileMenuToggle.addEventListener("click", () => {
    const isOpen = mobileNavPanel.classList.toggle("nav-open");
    mobileMenuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
}

/*----- Custom modal helper functions -----*/
function showConfirm(message) {
  return new Promise((resolve) => {
    const overlay = document.getElementById("customModalOverlay");
    const msgEl = document.getElementById("customModalMessage");
    const cancelBtn = document.getElementById("customModalCancel");
    const confirmBtn = document.getElementById("customModalConfirm");
    if (!overlay) {
      resolve(window.confirm(message));
      return;
    }

    msgEl.textContent = message;
    cancelBtn.style.display = "inline-block";
    overlay.classList.remove("hidden-tab");

    function cleanup(result) {
      overlay.classList.add("hidden-tab");
      confirmBtn.removeEventListener("click", onConfirm);
      cancelBtn.removeEventListener("click", onCancel);
      resolve(result);
    }
    function onConfirm() {
      cleanup(true);
    }
    function onCancel() {
      cleanup(false);
    }
    confirmBtn.addEventListener("click", onConfirm);
    cancelBtn.addEventListener("click", onCancel);
  });
}

function showAlert(message) {
  return new Promise((resolve) => {
    const overlay = document.getElementById("customModalOverlay");
    const msgEl = document.getElementById("customModalMessage");
    const cancelBtn = document.getElementById("customModalCancel");
    const confirmBtn = document.getElementById("customModalConfirm");
    if (!overlay) {
      window.alert(message);
      resolve();
      return;
    }

    msgEl.textContent = message;
    cancelBtn.style.display = "none";
    overlay.classList.remove("hidden-tab");

    function cleanup() {
      overlay.classList.add("hidden-tab");
      confirmBtn.removeEventListener("click", onOk);
      resolve();
    }
    function onOk() {
      cleanup();
    }
    confirmBtn.addEventListener("click", onOk);
  });
}
