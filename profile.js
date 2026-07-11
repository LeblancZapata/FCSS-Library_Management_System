/* ===== FCSS Library — profile.html page logic
   Works for both students and librarians, rendering different
   fields and hiding the borrowing panels for librarians. =====*/

if (currentSession) {
  const account = findAccount(currentSession.username);
  if (account) {
    renderProfileHero(account);
    renderPersonalInfo(account);
    wireEditInfoForm(account);

    if (account.role === "student") {
      renderStudentBorrowing(account);
    } else {
      const panel = document.getElementById("studentBorrowingInfo");
      if (panel) panel.style.display = "none";
    }
  }
  wireChangePasswordForm();
}

function renderProfileHero(account) {
  const nameEl = document.getElementById("profileName");
  const sublineEl = document.getElementById("profileSubline");
  const emailEl = document.getElementById("profileEmail");
  const tagEl = document.getElementById("profileTag");
  const avatarImg = document.getElementById("profileAvatar");
  const avatarInitials = document.getElementById("profileInitials");

  if (nameEl) nameEl.textContent = account.fullName;
  if (emailEl) emailEl.textContent = account.email || "—";

  if (account.photo) {
    avatarImg.src = account.photo;
    avatarImg.classList.remove("hidden-tab");
    avatarInitials.classList.add("hidden-tab");
  } else {
    const initials = account.fullName
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    avatarInitials.textContent = initials;
    avatarInitials.classList.remove("hidden-tab");
    avatarImg.classList.add("hidden-tab");
  }

  if (account.role === "student") {
    if (sublineEl)
      sublineEl.textContent = `${account.classLabel} · Franky Comprehensive Secondary School`;
    if (tagEl) tagEl.textContent = `Username: ${account.username}`;
  } else {
    if (sublineEl)
      sublineEl.textContent =
        "School Librarian · Franky Comprehensive Secondary School";
    if (tagEl)
      tagEl.textContent = `Staff ID: ${account.librarianId || account.username}`;
  }
}

function renderPersonalInfo(account) {
  const container = document.getElementById("personalInfoRows");
  if (!container) return;

  let rows = [];
  if (account.role === "student") {
    rows = [
      ["Full Name", account.fullName],
      ["Username", account.username],
      ["Class", account.classLabel],
    ];
    if (account.dob) rows.push(["Date of Birth", formatDate(account.dob)]);
    if (account.phone) rows.push(["Phone", account.phone]);
    if (account.email) rows.push(["Email", account.email]);
  } else {
    rows = [
      ["Full Name", account.fullName],
      ["Username", account.username],
      ["Staff ID", account.librarianId || "—"],
    ];
    if (account.phone) rows.push(["Phone", account.phone]);
    if (account.email) rows.push(["Email", account.email]);
  }

  container.innerHTML = rows
    .map(
      ([label, value]) =>
        `<div class="info-row"><span>${label}</span><span>${value}</span></div>`,
    )
    .join("");
}

function renderStudentBorrowing(account) {
  const borrows = getBorrows().filter((b) => b.username === account.username);
  const active = borrows.filter((b) => b.status === "active");
  const reserved = borrows.filter((b) => b.status === "reserved");
  const returned = borrows.filter((b) => b.status === "returned");
  const overdue = active.filter((b) => borrowStatus(b) === "overdue");

  const statsEl = document.getElementById("profileStats");
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat-card"><span class="num">${active.length}</span><span class="lbl">Books Borrowed</span></div>
      <div class="stat-card"><span class="num">${reserved.length}</span><span class="lbl">Pending Pickup</span></div>
      <div class="stat-card"><span class="num">${returned.length}</span><span class="lbl">Books Returned</span></div>
      <div class="stat-card"><span class="num">${overdue.length}</span><span class="lbl">Overdue</span></div>
    `;
  }

  const currentBody = document.getElementById("currentlyBorrowedBody");
  if (currentBody) {
    const currentItems = [...reserved, ...active];
    if (currentItems.length === 0) {
      currentBody.innerHTML = `<tr><td colspan="4">No books currently borrowed or reserved.</td></tr>`;
    } else {
      currentBody.innerHTML = currentItems
        .map((b) => {
          const book = findBook(b.bookId);
          const status = borrowStatus(b);
          let pillClass = "pill-due";
          let label = "Due Soon";
          let borrowedCol = formatDate(b.borrowDate);
          let dueCol = formatDate(b.dueDate);
          if (status === "overdue") {
            pillClass = "pill-overdue";
            label = `Overdue — Fine: ${calculateFine(b)} FCFA`;
          } else if (status === "reserved") {
            pillClass = "pill-reserved";
            label = "Awaiting Pickup";
            borrowedCol = "—";
            dueCol = "Collect by " + formatDateTime(reservationDeadline(b));
          }
          return `
            <tr>
              <td>${book ? book.title : "—"}</td>
              <td>${borrowedCol}</td>
              <td>${dueCol}</td>
              <td><span class="pill ${pillClass}">${label}</span></td>
            </tr>`;
        })
        .join("");
    }
  }

  const historyBody = document.getElementById("borrowingHistoryBody");
  if (historyBody) {
    if (returned.length === 0) {
      historyBody.innerHTML = `<tr><td colspan="4">No borrowing history yet.</td></tr>`;
    } else {
      historyBody.innerHTML = [...returned]
        .sort((a, b) => new Date(b.returnDate) - new Date(a.returnDate))
        .map((b) => {
          const book = findBook(b.bookId);
          return `
            <tr>
              <td>${book ? book.title : "—"}</td>
              <td>${formatDate(b.borrowDate)}</td>
              <td>${formatDate(b.returnDate)}</td>
              <td><span class="pill pill-ontime">Returned</span></td>
            </tr>`;
        })
        .join("");
    }
  }
}

function wireEditInfoForm(account) {
  const form = document.getElementById("editInfoForm");
  const msg = document.getElementById("editInfoMessage");
  if (!form) return;

  // Date of birth only makes sense for students.
  const dobField = document.getElementById("editDobField");
  if (dobField)
    dobField.style.display = account.role === "student" ? "flex" : "none";

  // Prefill with whatever is already saved.
  document.getElementById("editFullName").value = account.fullName || "";
  document.getElementById("editDob").value = account.dob || "";
  document.getElementById("editPhone").value = account.phone || "";
  document.getElementById("editEmail").value = account.email || "";

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const fullName = document.getElementById("editFullName").value.trim();
    const dob = document.getElementById("editDob").value;
    const phone = document.getElementById("editPhone").value.trim();
    const email = document.getElementById("editEmail").value.trim();

    if (!fullName) {
      showEditInfoMessage("Full name can't be empty.");
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showEditInfoMessage("Please enter a valid email address.");
      return;
    }

    const accounts = getAccounts();
    const stored = accounts.find((a) => a.username === currentSession.username);
    if (!stored) return;

    stored.fullName = fullName;
    if (stored.role === "student") stored.dob = dob;
    stored.phone = phone;
    stored.email = email;
    saveAccounts(accounts);

    renderProfileHero(stored);
    renderPersonalInfo(stored);
    showEditInfoMessage("Information saved.", true);
  });

  function showEditInfoMessage(text, success) {
    if (!msg) return;
    msg.textContent = text;
    msg.style.display = "block";
    msg.style.color = success ? "#1a7a3c" : "";
  }
}

function wireChangePasswordForm() {
  const form = document.getElementById("changePasswordForm");
  const msg = document.getElementById("passwordChangeMessage");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const current = document.getElementById("currentPassword").value;
    const next = document.getElementById("newPassword").value;
    const confirmVal = document.getElementById("confirmPassword").value;

    const accounts = getAccounts();
    const account = accounts.find(
      (a) => a.username === currentSession.username,
    );

    if (!account || account.password !== current) {
      showPasswordMessage("Current password is incorrect.");
      return;
    }
    if (next.length < 6) {
      showPasswordMessage("New password must be at least 6 characters.");
      return;
    }
    if (next !== confirmVal) {
      showPasswordMessage("New password and confirmation don't match.");
      return;
    }

    account.password = next;
    saveAccounts(accounts);
    form.reset();
    showPasswordMessage("Password updated successfully.", true);
  });

  function showPasswordMessage(text, success) {
    if (!msg) return;
    msg.textContent = text;
    msg.style.display = "block";
    msg.style.color = success ? "#1a7a3c" : "";
  }
}
