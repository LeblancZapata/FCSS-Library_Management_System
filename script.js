/*-----Logout----- */
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("fcssUser");
    window.location.href = "login.html";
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

/* ----- LOGIN PAGE — Login form ------ */
const loginForm = document.getElementById("login-form");
const errorMessage = document.getElementById("errorMessage");
if (loginForm && passwordInput) {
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

    // Demo "session" — stores who's logged in so other pages can greet them.
    // This is NOT secure; swap in real authentication when you have a backend.
    localStorage.setItem("fcssUser", username);
    window.location.href = "index.html";
  });
}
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

/*----- PROFILE PAGE — Greet the logged-in user -----*/
const profileNameEl = document.getElementById("profileName");
if (profileNameEl) {
  const storedUser = localStorage.getItem("fcssUser");
  if (storedUser) {
    profileNameEl.textContent = storedUser;
  }
}
