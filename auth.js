/* ===== FCSS Library — Auth & Session ===== */
const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes of inactivity

function getSession() {
  const raw = localStorage.getItem(DB_KEYS.session);
  return raw ? JSON.parse(raw) : null;
}

function setSession(username, role) {
  localStorage.setItem(
    DB_KEYS.session,
    JSON.stringify({ username, role, loginTime: Date.now() }),
  );
}

function clearSession() {
  localStorage.removeItem(DB_KEYS.session);
}

/*-----Attempts a Login -----*/
function login(username, password) {
  const account = findAccount(username);
  if (!account || account.password !== password) {
    return { ok: false, reason: "Incorrect username or password." };
  }
  setSession(account.username, account.role);
  return {
    ok: true,
    session: { username: account.username, role: account.role },
  };
}

/*----- Redirects to login.html if nobody is signed in ----- */
function requireAuth(allowedRoles) {
  const session = getSession();
  if (!session) {
    window.location.href = "login.html";
    return null;
  }
  if (Date.now() - session.loginTime > SESSION_TIMEOUT_MS) {
    clearSession();
    window.location.href = "login.html";
    return null;
  }
  session.loginTime = Date.now();
  localStorage.setItem(DB_KEYS.session, JSON.stringify(session));

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    window.location.href = "index.html";
    return null;
  }
  return session;
}

/*----- Sends a signed-in user of the wrong role to their own home instead
   of just blocking them, so nobody lands on a dead end. ----- */
function requireRole(role, fallbackUrl) {
  const session = requireAuth();
  if (session && session.role !== role) {
    window.location.href = fallbackUrl;
    return null;
  }
  return session;
}

function logout() {
  clearSession();
  window.location.href = "login.html";
}
