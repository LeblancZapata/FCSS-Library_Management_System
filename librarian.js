/* ===== FCSS Library — Librarian Dashboard logic (librarian.html) ===== */

if (currentSession && currentSession.role === "librarian") {
  wireLibrarianTabs();
  renderOverview();
  renderManageCatalog();
  renderManageBorrows();
  renderManageAccounts();
  wireLibrarianForms();
}

/* ---------------- Tabs ---------------- */

function wireLibrarianTabs() {
  const tabs = document.querySelectorAll(".lib-tabs .filter-tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      document.querySelectorAll(".lib-tab-panel").forEach((panel) => {
        panel.style.display = "none";
      });
      const target = document.getElementById("tab-" + tab.dataset.tab);
      if (target) target.style.display = "block";
    });
  });
}

/* ---------------- Overview ---------------- */

function renderOverview() {
  const statsEl = document.getElementById("overviewStats");
  if (!statsEl) return;

  const books = getBooks();
  const borrows = getBorrows();
  const accounts = getAccounts();

  const totalCopies = books.reduce((sum, b) => sum + b.totalCopies, 0);
  const availableCopies = books.reduce((sum, b) => sum + b.availableCopies, 0);
  const activeBorrows = borrows.filter(
    (b) => borrowStatus(b) === "active" || borrowStatus(b) === "overdue",
  );
  const overdue = borrows.filter((b) => borrowStatus(b) === "overdue");
  const students = accounts.filter((a) => a.role === "student");

  const stats = [
    { num: books.length, lbl: "Titles in Catalog" },
    { num: `${availableCopies}/${totalCopies}`, lbl: "Copies Available" },
    { num: activeBorrows.length, lbl: "Active Borrows" },
    { num: overdue.length, lbl: "Overdue" },
    { num: students.length, lbl: "Registered Students" },
  ];

  statsEl.innerHTML = stats
    .map(
      (s) =>
        `<div class="stat-card"><span class="num">${s.num}</span><span class="lbl">${s.lbl}</span></div>`,
    )
    .join("");

  const activityBody = document.querySelector("#recentActivityTable tbody");
  if (activityBody) {
    const recent = [...borrows]
      .sort((a, b) => new Date(b.borrowDate) - new Date(a.borrowDate))
      .slice(0, 8);
    activityBody.innerHTML = recent
      .map((b) => {
        const book = findBook(b.bookId);
        const account = findAccount(b.username);
        const status = borrowStatus(b);
        return `
          <tr>
            <td>${book ? book.title : "—"}</td>
            <td>${account ? account.fullName : b.username}</td>
            <td>${formatDate(b.borrowDate)}</td>
            <td>${formatDate(b.dueDate)}</td>
            <td>${statusPill(status)}</td>
          </tr>`;
      })
      .join("");
  }
}

function statusPill(status) {
  if (status === "overdue")
    return `<span class="pill pill-overdue">Overdue</span>`;
  if (status === "returned")
    return `<span class="pill pill-ontime">Returned</span>`;
  return `<span class="pill pill-due">Active</span>`;
}

/* ---------------- Manage Catalog ---------------- */

function renderManageCatalog() {
  const body = document.querySelector("#manageCatalogTable tbody");
  if (!body) return;

  const books = getBooks();
  body.innerHTML = books
    .map((b) => {
      const status = bookStatus(b);
      const badgeClass =
        status === "available" ? "status-available" : "status-borrowed";
      return `
        <tr>
          <td>${b.title}</td>
          <td>${b.author}</td>
          <td>${b.genre}</td>
          <td>${b.availableCopies}/${b.totalCopies}</td>
          <td><span class="status-badge ${badgeClass}">${status}</span></td>
          <td><button type="button" class="btn-action btn-secondary" data-delete-book="${b.id}">Delete</button></td>
        </tr>`;
    })
    .join("");

  body.querySelectorAll("[data-delete-book]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-delete-book");
      const hasActiveBorrows = getBorrows().some(
        (br) => br.bookId === id && br.status === "active",
      );
      if (hasActiveBorrows) {
        alert(
          "This title has copies currently borrowed. It can't be removed until all copies are returned.",
        );
        return;
      }
      if (!confirm("Remove this book from the catalog?")) return;
      saveBooks(getBooks().filter((b) => b.id !== id));
      renderManageCatalog();
      renderOverview();
    });
  });
}

function wireLibrarianForms() {
  const addBookForm = document.getElementById("addBookForm");
  if (addBookForm) {
    addBookForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("newBookTitle").value.trim();
      const author = document.getElementById("newBookAuthor").value.trim();
      const genre = document.getElementById("newBookGenre").value.trim();
      const copies =
        parseInt(document.getElementById("newBookCopies").value, 10) || 1;

      const books = getBooks();
      books.push({
        id: "b" + Date.now(),
        title,
        author,
        genre,
        cover: "📖",
        coverClass: "cv-navy",
        totalCopies: copies,
        availableCopies: copies,
      });
      saveBooks(books);
      addBookForm.reset();
      renderManageCatalog();
      renderOverview();
    });
  }

  /* ---------------- Manage Accounts forms ---------------- */

  const addStudentForm = document.getElementById("addStudentForm");
  if (addStudentForm) {
    addStudentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fullName = document.getElementById("newStudentName").value.trim();
      const formLabel = document.getElementById("newStudentForm").value;
      const stream = document.getElementById("newStudentStream").value.trim();
      const classNumber = document
        .getElementById("newStudentNumber")
        .value.trim();

      if (!fullName || !formLabel || !classNumber) {
        alert("Please fill in the student's name, class and class number.");
        return;
      }

      const username = generateStudentUsername(formLabel, stream, classNumber);
      if (findAccount(username)) {
        alert(`An account with username ${username} already exists.`);
        return;
      }
      const password = generatePassword();

      const accounts = getAccounts();
      accounts.push({
        username,
        password,
        role: "student",
        fullName,
        classLabel: stream ? `${formLabel} ${stream.toUpperCase()}` : formLabel,
        matric: "",
        dob: "",
        phone: "",
        email: "",
        memberSince: new Date().toLocaleDateString("en-GB", {
          month: "long",
          year: "numeric",
        }),
      });
      saveAccounts(accounts);
      addStudentForm.reset();
      renderManageAccounts();
      renderOverview();
      alert(
        `Account created.\n\nUsername: ${username}\nTemporary password: ${password}\n\nShare these with the student — this password won't be shown again.`,
      );
    });
  }

  const addLibrarianForm = document.getElementById("addLibrarianForm");
  if (addLibrarianForm) {
    addLibrarianForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const firstName = document.getElementById("newLibName").value.trim();
      const email = document.getElementById("newLibEmail").value.trim();
      const phone = document.getElementById("newLibPhone").value.trim();

      if (!firstName) {
        alert("Please enter the librarian's first name.");
        return;
      }

      const number = nextLibrarianNumber();
      const username = generateLibrarianUsername(number, firstName);
      const password = generatePassword();

      const accounts = getAccounts();
      accounts.push({
        username,
        password,
        role: "librarian",
        fullName: firstName,
        librarianId: "L" + String(number).padStart(3, "0"),
        phone,
        email,
        memberSince: new Date().toLocaleDateString("en-GB", {
          month: "long",
          year: "numeric",
        }),
      });
      saveAccounts(accounts);
      addLibrarianForm.reset();
      renderManageAccounts();
      renderOverview();
      alert(
        `Account created.\n\nUsername: ${username}\nTemporary password: ${password}\n\nShare these with the librarian — this password won't be shown again.`,
      );
    });
  }
}

/* ---------------- Manage Borrows ---------------- */

function renderManageBorrows() {
  const body = document.querySelector("#manageBorrowsTable tbody");
  if (!body) return;

  const active = getBorrows().filter((b) => b.status === "active");
  body.innerHTML = active
    .map((b) => {
      const book = findBook(b.bookId);
      const account = findAccount(b.username);
      const status = borrowStatus(b);
      return `
        <tr>
          <td>${book ? book.title : "—"}</td>
          <td>${account ? account.fullName : b.username}</td>
          <td>${formatDate(b.borrowDate)}</td>
          <td>${formatDate(b.dueDate)}</td>
          <td>${statusPill(status)}</td>
          <td><button type="button" class="btn-action btn-primary" data-return="${b.id}">Mark Returned</button></td>
        </tr>`;
    })
    .join("");

  if (active.length === 0) {
    body.innerHTML = `<tr><td colspan="6">No active borrows right now.</td></tr>`;
  }

  body.querySelectorAll("[data-return]").forEach((btn) => {
    btn.addEventListener("click", () => {
      returnBook(btn.getAttribute("data-return"));
      renderManageBorrows();
      renderManageCatalog();
      renderOverview();
    });
  });
}

/* ---------------- Manage Accounts ---------------- */

function renderManageAccounts() {
  const body = document.querySelector("#accountsTable tbody");
  if (!body) return;

  const accounts = getAccounts();
  body.innerHTML = accounts
    .map((a) => {
      const contact = a.email || a.phone || "—";
      const isSelf = a.username === currentSession.username;
      return `
        <tr>
          <td>${a.username}</td>
          <td>${a.fullName}</td>
          <td>${a.role}</td>
          <td>${contact}</td>
          <td>${isSelf ? "" : `<button type="button" class="btn-action btn-secondary" data-delete-account="${a.username}">Delete</button>`}</td>
        </tr>`;
    })
    .join("");

  body.querySelectorAll("[data-delete-account]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const username = btn.getAttribute("data-delete-account");
      if (!confirm(`Remove the account ${username}? This cannot be undone.`))
        return;
      saveAccounts(getAccounts().filter((a) => a.username !== username));
      renderManageAccounts();
      renderOverview();
    });
  });
}
