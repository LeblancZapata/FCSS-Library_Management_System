/* ===== FCSS Library — Student Dashboard logic (index.html) ===== */
if (currentSession) {
  const welcomeEl = document.getElementById("welcomeName");
  const account = findAccount(currentSession.username);
  if (welcomeEl && account) {
    welcomeEl.textContent = `Hi, ${account.fullName.split(" ")[0]}`;
  }

  renderMyBorrowsWidget(currentSession.username);
  wireStudentSidebar();
}

function renderMyBorrowsWidget(username) {
  const el = document.getElementById("myBorrowsWidget");
  if (!el) return;

  const myActive = getBorrows().filter(
    (b) => b.username === username && b.status === "active",
  );

  if (myActive.length === 0) {
    el.innerHTML = `<p class="empty-state">You have no books borrowed right now. Visit the <a href="catalog.html">catalog</a> to find something to read.</p>`;
    return;
  }

  el.innerHTML = myActive
    .map((b) => {
      const book = findBook(b.bookId);
      const status = borrowStatus(b);
      const pillClass = status === "overdue" ? "pill-overdue" : "pill-due";
      const label =
        status === "overdue" ? "Overdue" : "Due " + formatDate(b.dueDate);
      return `
        <div class="mini-borrow-row">
          <span>${book ? book.title : "Unknown title"}</span>
          <span class="pill ${pillClass}">${label}</span>
        </div>`;
    })
    .join("");
}

function wireStudentSidebar() {
  const go = (id, url) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", () => (window.location.href = url));
  };
  go("sbSearch", "catalog.html");
  go("sbBorrow", "catalog.html");
  go("sbReturn", "profile.html");
  go("sbOnline", "catalog.html#online");
  go("sbManage", "profile.html");
}
