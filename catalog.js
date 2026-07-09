/* ===== FCSS Library — catalog.html page logic
   Renders the physical book catalog from the shared data layer
   and implements live search, genre filtering, and borrowing. ===== */

let activeGenre = "All";
let searchTerm = "";

function renderCatalog() {
  const grid = document.getElementById("physicalBookGrid");
  const emptyMsg = document.getElementById("noResultsMsg");
  if (!grid) return;

  const isStudent = currentSession && currentSession.role === "student";
  const term = searchTerm.trim().toLowerCase();

  const books = getBooks().filter((b) => {
    const matchesGenre = activeGenre === "All" || b.genre === activeGenre;
    const matchesTerm =
      !term ||
      b.title.toLowerCase().includes(term) ||
      b.author.toLowerCase().includes(term) ||
      b.genre.toLowerCase().includes(term);
    return matchesGenre && matchesTerm;
  });

  if (books.length === 0) {
    grid.innerHTML = "";
    if (emptyMsg) emptyMsg.style.display = "block";
    return;
  }
  if (emptyMsg) emptyMsg.style.display = "none";

  grid.innerHTML = books
    .map((book) => {
      const status = bookStatus(book);
      const badgeClass =
        status === "available" ? "status-available" : "status-borrowed";
      const badgeLabel = status === "available" ? "Available" : "Borrowed";

      let actionsHtml = "";
      if (isStudent) {
        actionsHtml =
          status === "available"
            ? `<button class="btn-action btn-primary" data-borrow="${book.id}">Borrow</button>`
            : `<button class="btn-action btn-primary" disabled>Unavailable</button>`;
      } else {
        actionsHtml = `<a href="index.html" class="btn-action btn-secondary">Manage in Dashboard</a>`;
      }
      return `
      <article class="book-card">
        <span class="punch-hole" aria-hidden="true"></span>
        <div class="book-cover ${book.coverClass}">
          ${book.cover}
          <span class="spine-label">${book.callNumber || "—"}</span>
        </div>
        <div class="book-body">
          <p class="book-genre">${book.genre} <span class="call-number">${book.callNumber || ""}</span></p>
          <h3 class="book-title">${book.title}</h3>
          <p class="book-author">${book.author}</p>
          <span class="status-stamp status-stamp-${status}">${badgeLabel}</span>
          <p class="copies-note">${book.availableCopies} of ${book.totalCopies} copies available</p>
        </div>
        <div class="book-actions">${actionsHtml}</div>
      </article>`;
    })
    .join("");

  if (isStudent) {
    grid.querySelectorAll("[data-reserve]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const result = reserveBook(
          currentSession.username,
          btn.getAttribute("data-reserve"),
        );
        if (!result.ok) {
          alert(result.reason);
          return;
        }
        alert(
          "Reserved. Head to the library to pick it up — the librarian will check you out when you arrive.",
        );
        renderCatalog();
      });
    });
  }
}

/* ----- Filters ------ */

const genreTabs = document.querySelectorAll("#genreFilterTabs .filter-tab");
genreTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    genreTabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    activeGenre = tab.getAttribute("data-genre");
    renderCatalog();
  });
});

const searchInput = document.getElementById("catalogSearchInput");
const searchBtn = document.getElementById("catalogSearchBtn");
if (searchInput) {
  searchInput.addEventListener("input", () => {
    searchTerm = searchInput.value;
    renderCatalog();
  });
}
if (searchBtn) {
  searchBtn.addEventListener("click", (e) => {
    e.preventDefault();
    searchTerm = searchInput ? searchInput.value : "";
    renderCatalog();
  });
}

if (currentSession) {
  renderCatalog();
}
