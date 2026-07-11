/* ===== FCSS Library — Student Dashboard logic (index.html) ===== */
if (currentSession) {
  renderMyBorrowsWidget(currentSession.username);
  wireStudentSidebar();
}

function renderMyBorrowsWidget(username) {
  const el = document.getElementById("myBorrowsWidget");
  if (!el) return;

  const myItems = getBorrows().filter(
    (b) =>
      b.username === username &&
      (b.status === "active" || b.status === "reserved"),
  );

  if (myItems.length === 0) {
    el.innerHTML = `<p class="empty-state">You have no books borrowed or reserved right now. Visit the <a href="catalog.html">catalog</a> to find something to read.</p>`;
    return;
  }

  el.innerHTML = myItems
    .map((b) => {
      const book = findBook(b.bookId);
      const status = borrowStatus(b);
      let pillClass = "pill-due";
      let label = "Due " + formatDate(b.dueDate);
      if (status === "overdue") {
        pillClass = "pill-overdue";
        label = `Overdue — Fine: ${calculateFine(b)} FCFA`;
      } else if (status === "reserved") {
        pillClass = "pill-reserved";
        label = "Collect by " + formatDateTime(reservationDeadline(b));
      }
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
  go("sbBorrow", "catalog.html#catalog");
  go("sbOnline", "catalog.html#online");
  go("sbManage", "profile.html");
}
