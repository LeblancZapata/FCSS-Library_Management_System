/* ===== FCSS Library — Librarian Dashboard logic (librarian.html) ===== */

if (currentSession && currentSession.role === "librarian") {
  wireLibrarianTabs();
  renderOverview();
  renderManageCatalog();
  renderManagePickups();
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
        panel.classList.add("hidden-tab");
      });
      const target = document.getElementById("tab-" + tab.dataset.tab);
      if (target) target.classList.remove("hidden-tab");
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
  const pending = borrows.filter((b) => b.status === "reserved");
  const students = accounts.filter((a) => a.role === "student");

  const stats = [
    { num: books.length, lbl: "Titles in Catalog" },
    { num: `${availableCopies}/${totalCopies}`, lbl: "Copies Available" },
    { num: activeBorrows.length, lbl: "Active Borrows" },
    { num: pending.length, lbl: "Pending Pickup" },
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
    //
    const recordDate = (b) => b.returnDate || b.borrowDate || b.reserveDate;
    const recent = [...borrows]
      .sort((a, b) => new Date(recordDate(b)) - new Date(recordDate(a)))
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
            <td>${b.borrowDate ? formatDate(b.borrowDate) : "—"}</td>
            <td>${b.dueDate ? formatDate(b.dueDate) : "—"}</td>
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
  if (status === "reserved")
    return `<span class="pill pill-reserved">Reserved</span>`;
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
      const badgeLabel = status === "available" ? "Available" : "Borrowed";
      return `
        <tr>
          <td>${b.title}</td>
          <td>${b.author}</td>
          <td>${b.genre}</td>
          <td>${b.shelfNumber || "—"}</td>
          <td>${b.availableCopies}/${b.totalCopies}</td>
          <td><span class="status-stamp status-stamp-${status}">${badgeLabel}</span></td>
          <td><button type="button" class="btn-action btn-light-secondary" data-delete-book="${b.id}">Delete</button></td>
        </tr>`;
    })
    .join("");

  body.querySelectorAll("[data-delete-book]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-delete-book");
      const hasActiveBorrows = getBorrows().some(
        (br) => br.bookId === id && br.status === "active",
      );
      if (hasActiveBorrows) {
        await showAlert(
          "This title has copies currently borrowed. It can't be removed until all copies are returned.",
        );
        return;
      }
      if (!(await showConfirm("Remove this book from the catalog?"))) return;
      saveBooks(getBooks().filter((b) => b.id !== id));
      renderManageCatalog();
      renderOverview();
    });
  });
}

function wireLibrarianForms() {
  const photoInput = document.getElementById("photoUploadInput");
  if (photoInput) {
    photoInput.addEventListener("change", () => {
      const file = photoInput.files[0];
      const username = photoInput.dataset.targetUsername;
      if (file && username) {
        handlePhotoUpload(username, file);
      }
      photoInput.value = "";
    });
  }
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
        shelfNumber: generateShelfNumber(genre, author, title),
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
    addStudentForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fullName = document.getElementById("newStudentName").value.trim();
      const formLabel = document.getElementById("newStudentForm").value;
      const stream = document.getElementById("newStudentStream").value.trim();
      const classNumber = document
        .getElementById("newStudentNumber")
        .value.trim();

      if (!fullName || !formLabel || !classNumber) {
        await showAlert(
          "Please fill in the student's name, class and class number.",
        );
        return;
      }

      const username = generateStudentUsername(formLabel, stream, classNumber);
      if (findAccount(username)) {
        await showAlert(`An account with username ${username} already exists.`);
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
        dob: "",
        phone: "",
        email: "",
        photo: " ",
      });
      saveAccounts(accounts);
      addStudentForm.reset();
      renderManageAccounts();
      renderOverview();
      await showAlert(
        `Account created.\n\nUsername: ${username}\nTemporary password: ${password}\n\nShare these with the student — this password won't be shown again.`,
      );
    });
  }

  const addLibrarianForm = document.getElementById("addLibrarianForm");
  if (addLibrarianForm) {
    addLibrarianForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const firstName = document.getElementById("newLibName").value.trim();
      const email = document.getElementById("newLibEmail").value.trim();
      const phone = document.getElementById("newLibPhone").value.trim();

      if (!firstName) {
        await showAlert("Please enter the librarian's first name.");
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
        photo: " ",
      });
      saveAccounts(accounts);
      addLibrarianForm.reset();
      renderManageAccounts();
      renderOverview();
      await showAlert(
        `Account created.\n\nUsername: ${username}\nTemporary password: ${password}\n\nShare these with the librarian — this password won't be shown again.`,
      );
    });
  }
}

/* ---------------- Pending Pickup (reservations) ---------------- */

function renderManagePickups() {
  const body = document.querySelector("#managePickupsTable tbody");
  if (!body) return;

  const pending = getBorrows().filter((b) => b.status === "reserved");

  if (pending.length === 0) {
    body.innerHTML = `<tr><td colspan="5">No pending reservations right now.</td></tr>`;
  } else {
    body.innerHTML = pending
      .map((b) => {
        const book = findBook(b.bookId);
        const account = findAccount(b.username);
        return `
          <tr>
            <td>${book ? book.title : "—"}</td>
            <td>${account ? account.fullName : b.username}</td>
            <td>${formatDate(b.reserveDate)}</td>
            <td>${formatDateTime(reservationDeadline(b))}</td>
            <td>
              <button type="button" class="btn-action btn-primary" data-confirm-pickup="${b.id}">Confirm Pickup</button>
              <button type="button" class="btn-action btn-light-secondary" data-cancel-reservation="${b.id}">Cancel</button>
            </td>
          </tr>`;
      })
      .join("");
  }

  body.querySelectorAll("[data-confirm-pickup]").forEach((btn) => {
    btn.addEventListener("click", () => {
      confirmPickup(btn.getAttribute("data-confirm-pickup"));
      renderManagePickups();
      renderManageBorrows();
      renderOverview();
    });
  });

  body.querySelectorAll("[data-cancel-reservation]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (
        !(await showConfirm(
          "Cancel this reservation and release the copy back to the catalog?",
        ))
      )
        return;
      cancelReservation(btn.getAttribute("data-cancel-reservation"));
      renderManagePickups();
      renderManageCatalog();
      renderOverview();
    });
  });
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
          <td>${statusPill(status)}${status === "overdue" ? ` <strong>Fine: ${calculateFine(b)} FCFA</strong>` : ""}</td>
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
      const changePhotoBtn = `<button type="button" class="btn-action btn-light-secondary" data-change-photo="${a.username}">Change Photo</button>`;
      const actions = isSelf
        ? changePhotoBtn
        : `${changePhotoBtn}
     <button type="button" class="btn-action btn-light-secondary" data-reset-password="${a.username}">Reset Password</button>
     <button type="button" class="btn-action btn-light-secondary" data-delete-account="${a.username}">Delete</button>`;
      return `
        <tr>
          <td>${a.username}</td>
          <td>${a.fullName}</td>
          <td>${a.role}</td>
          <td>${contact}</td>
          <td>${actions}</td>
        </tr>`;
    })
    .join("");

  body.querySelectorAll("[data-delete-account]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const username = btn.getAttribute("data-delete-account");
      if (
        !(await showConfirm(
          `Remove the account ${username}? This cannot be undone.`,
        ))
      )
        return;
      saveAccounts(getAccounts().filter((a) => a.username !== username));
      renderManageAccounts();
      renderOverview();
    });
  });

  body.querySelectorAll("[data-reset-password]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const username = btn.getAttribute("data-reset-password");
      if (
        !(await showConfirm(
          `Reset the password for ${username}? Their old password will stop working immediately.`,
        ))
      )
        return;

      const accounts = getAccounts();
      const account = accounts.find((a) => a.username === username);
      if (!account) return;

      const newPassword = generatePassword();
      account.password = newPassword;
      saveAccounts(accounts);

      await showAlert(
        `Password reset for ${username}.\n\nNew temporary password: ${newPassword}\n\nShare this with them directly — it won't be shown again. They can change it themselves afterward from their Profile page.`,
      );
    });
  });
  body.querySelectorAll("[data-change-photo]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const username = btn.getAttribute("data-change-photo");
      const input = document.getElementById("photoUploadInput");
      input.dataset.targetUsername = username;
      input.click();
    });
  });
}

function handlePhotoUpload(username, file) {
  const reader = new FileReader();
  reader.onload = () => {
    const accounts = getAccounts();
    const account = accounts.find((a) => a.username === username);
    if (account) {
      account.photo = reader.result;
      saveAccounts(accounts);
      renderManageAccounts();
    }
  };
  reader.readAsDataURL(file);
}
