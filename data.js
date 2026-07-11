/* ===== FCSS Library — Data Layer ===== */

const DB_KEYS = {
  accounts: "fcss_accounts",
  books: "fcss_books",
  borrows: "fcss_borrows",
  session: "fcss_session",
};

/* ----- Username / password generation
   Student username  = FormCode + Stream + 2-digit class number
     e.g. Form 3 "B" stream, number 35 -> F3B35
   Librarian username = "L" + 3-digit librarian number + first name
    e.g. librarian #1, Elad -> L001Elad
    Temporary passwords are randomly generated ----*/

const FORM_CODES = {
  "Form 1": "F1",
  "Form 2": "F2",
  "Form 3": "F3",
  "Form 4": "F4",
  "Form 5": "F5",
  "Lower Sixth": "LS",
  "Upper Sixth": "US",
};

function generateStudentUsername(formLabel, stream, classNumber) {
  const formCode =
    FORM_CODES[formLabel] || formLabel.replace(/\s+/g, "").toUpperCase();
  const streamCode = stream ? String(stream).toUpperCase() : "";
  const num = String(classNumber).padStart(2, "0");
  return `${formCode}${streamCode}${num}`;
}

function generateLibrarianUsername(librarianNumber, firstName) {
  const num = String(librarianNumber).padStart(3, "0");
  const name = firstName.charAt(0).toUpperCase() + firstName.slice(1);
  return `L${num}${name}`;
}

function generatePassword(length = 8) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  let pwd = "";
  for (let i = 0; i < length; i++) {
    pwd += chars[Math.floor(Math.random() * chars.length)];
  }
  return pwd;
}

/* Next free librarian number, based on existing accounts (L001, L002, ...) */
function nextLibrarianNumber() {
  const librarians = getAccounts().filter((a) => a.role === "librarian");
  const numbers = librarians.map((a) =>
    parseInt((a.librarianId || "L000").slice(1), 10),
  );
  const max = numbers.length ? Math.max(...numbers) : 0;
  return max + 1;
}

// These two give each book a label number, like a real library shelf number.
// We use them to make up a call number for every book automatically.
const DEWEY_RANGES = {
  Science: "500",
  Mathematics: "510",
  Technology: "004",
  Literature: "820",
  History: "909",
};

const DEWEY_SUBJECT_KEYWORDS = [
  { code: "530", keywords: ["physics"] },
  { code: "540", keywords: ["chemistry"] },
  { code: "570", keywords: ["biology", "botany", "zoology"] },
  { code: "515", keywords: ["calculus"] },
  { code: "511", keywords: ["discrete math", "discrete mathematics"] },
  { code: "005", keywords: ["algorithm", "programming", "software"] },
  { code: "004", keywords: ["computer"] },
  { code: "909", keywords: ["history", "world war"] },
];

function generateShelfNumber(genre, author, title) {
  const titleLower = (title || "").toLowerCase();
  const subject = DEWEY_SUBJECT_KEYWORDS.find((s) =>
    s.keywords.some((k) => titleLower.includes(k)),
  );
  const base = subject ? subject.code : DEWEY_RANGES[genre] || "000";

  // Get the author's surname (last name).
  const firstAuthor = (author || "").split(/[,&]/)[0].trim();
  const nameParts = firstAuthor.split(/\s+/).filter(Boolean);
  const surname = nameParts.length ? nameParts[nameParts.length - 1] : "";

  // Remove accents so names like "Bâ" still work.
  const initials =
    surname
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z]/g, "")
      .slice(0, 3)
      .toUpperCase() || "XXX";

  return `${base} ${initials}`;
}

/*----- Seed Data of accounts and books -----*/

function seedDatabase() {
  if (!localStorage.getItem(DB_KEYS.accounts)) {
    const accounts = [
      {
        username: generateStudentUsername("Form 5", "A", 12),
        password: "Student@123",
        role: "student",
        fullName: "Tsane Leblanc",
        classLabel: "Form 5 A (Science)",
        dob: "2008-03-14",
        phone: "+237 670 12 34 56",
        email: "leblanctsane3@gmail.com",
        photo: "",
      },
      {
        username: generateStudentUsername("Form 3", "B", 35),
        password: "Student@123",
        role: "student",
        fullName: "Ngu Patricia",
        classLabel: "Form 3 B",
        dob: "2010-08-02",
        phone: "+237 675 44 21 09",
        email: "ngupatricia35@gmail.com",
        photo: "",
      },
      {
        username: generateLibrarianUsername(1, "Elad"),
        password: "Librarian@123",
        role: "librarian",
        fullName: "Elad Terence",
        librarianId: "L001",
        phone: "+237 696 232 685",
        email: "elterry@gmail.com",
        photo: "Profile image.jpeg",
      },
    ];
    saveAccounts(accounts);
  }

  if (!localStorage.getItem(DB_KEYS.books)) {
    const books = [
      {
        id: "b1",
        title: "Fundamentals of Physics",
        author: "Halliday & Resnick",
        genre: "Science",
        cover: "📘",
        coverClass: "cv-navy",
        shelfNumber: "530 HAL",
        totalCopies: 3,
        availableCopies: 2,
      },
      {
        id: "b2",
        title: "Things Fall Apart",
        author: "Chinua Achebe",
        genre: "Literature",
        cover: "📕",
        coverClass: "cv-wine",
        shelfNumber: "820 ACH",
        totalCopies: 4,
        availableCopies: 4,
      },
      {
        id: "b3",
        title: "Introduction to Calculus",
        author: "James Stewart",
        genre: "Mathematics",
        cover: "📗",
        coverClass: "cv-sage",
        shelfNumber: "515 STE",
        totalCopies: 2,
        availableCopies: 0,
      },
      {
        id: "b4",
        title: "Computer Science: An Overview",
        author: "J. Glenn Brookshear",
        genre: "Technology",
        cover: "💻",
        coverClass: "cv-slate",
        shelfNumber: "004 BRO",
        totalCopies: 3,
        availableCopies: 3,
      },
      {
        id: "b5",
        title: "A History of the Modern World",
        author: "R.R. Palmer",
        genre: "History",
        cover: "🌍",
        coverClass: "cv-sky",
        shelfNumber: "909 PAL",
        totalCopies: 2,
        availableCopies: 1,
      },
      {
        id: "b6",
        title: "Campbell Biology",
        author: "Jane B. Reece",
        genre: "Science",
        cover: "🧬",
        coverClass: "cv-crimson",
        shelfNumber: "570 REE",
        totalCopies: 3,
        availableCopies: 3,
      },
      {
        id: "b7",
        title: "Chemistry: The Central Science",
        author: "Theodore L. Brown",
        genre: "Science",
        cover: "🧪",
        coverClass: "cv-sage",
        shelfNumber: "540 BRO",
        totalCopies: 2,
        availableCopies: 2,
      },
      {
        id: "b8",
        title: "Half of a Yellow Sun",
        author: "Chimamanda Ngozi Adichie",
        genre: "Literature",
        cover: "📙",
        coverClass: "cv-crimson",
        shelfNumber: "820 ADI",
        totalCopies: 3,
        availableCopies: 3,
      },
      {
        id: "b9",
        title: "So Long a Letter",
        author: "Mariama Bâ",
        genre: "Literature",
        cover: "📓",
        coverClass: "cv-slate",
        shelfNumber: "820 BA",
        totalCopies: 2,
        availableCopies: 2,
      },
      {
        id: "b10",
        title: "Discrete Mathematics and Its Applications",
        author: "Kenneth H. Rosen",
        genre: "Mathematics",
        cover: "📐",
        coverClass: "cv-navy",
        shelfNumber: "511 ROS",
        totalCopies: 2,
        availableCopies: 2,
      },
      {
        id: "b11",
        title: "World History: Patterns of Interaction",
        author: "Roger B. Beck",
        genre: "History",
        cover: "🗺️",
        coverClass: "cv-wine",
        shelfNumber: "909 BEC",
        totalCopies: 2,
        availableCopies: 2,
      },
      {
        id: "b12",
        title: "Introduction to Algorithms",
        author: "Cormen, Leiserson & Rivest",
        genre: "Technology",
        cover: "🖥️",
        coverClass: "cv-sky",
        shelfNumber: "005 COR",
        totalCopies: 2,
        availableCopies: 2,
      },
    ];
    saveBooks(books);
  }

  if (!localStorage.getItem(DB_KEYS.borrows)) {
    const today = new Date();
    const shift = (n) => {
      const d = new Date(today);
      d.setDate(d.getDate() + n);
      return d.toISOString().slice(0, 10);
    };
    const leblancUsername = generateStudentUsername("Form 5", "A", 12);
    const patriciaUsername = generateStudentUsername("Form 3", "B", 35);

    const borrows = [
      {
        id: "br1",
        bookId: "b3",
        username: leblancUsername,
        borrowDate: shift(-20),
        dueDate: shift(-6),
        returnDate: null,
        status: "active",
      },
      {
        id: "br2",
        bookId: "b1",
        username: leblancUsername,
        borrowDate: shift(-10),
        dueDate: shift(4),
        returnDate: null,
        status: "active",
      },
      {
        id: "br3",
        bookId: "b2",
        username: leblancUsername,
        borrowDate: shift(-50),
        dueDate: shift(-36),
        returnDate: shift(-38),
        status: "returned",
      },
      {
        id: "br4",
        bookId: "b6",
        username: leblancUsername,
        borrowDate: shift(-70),
        dueDate: shift(-56),
        returnDate: shift(-58),
        status: "returned",
      },
      {
        id: "br5",
        bookId: "b5",
        username: leblancUsername,
        borrowDate: shift(-95),
        dueDate: shift(-81),
        returnDate: shift(-79),
        status: "returned",
      },
      // Patricia's copy of Calculus — together with Leblanc's br1, this accounts
      // for both of b3's copies being out (totalCopies: 2, availableCopies: 0).
      {
        id: "br6",
        bookId: "b3",
        username: patriciaUsername,
        borrowDate: shift(-15),
        dueDate: shift(-1),
        returnDate: null,
        status: "active",
      },
      // Patricia's copy of History — accounts for b5's one missing copy
      // (totalCopies: 2, availableCopies: 1), since Leblanc's br5 is already returned.
      {
        id: "br7",
        bookId: "b5",
        username: patriciaUsername,
        borrowDate: shift(-8),
        dueDate: shift(6),
        returnDate: null,
        status: "active",
      },
      // A returned book too, so Patricia's own profile has some history to show.
      {
        id: "br8",
        bookId: "b4",
        username: patriciaUsername,
        borrowDate: shift(-30),
        dueDate: shift(-16),
        returnDate: shift(-18),
        status: "returned",
      },
    ];
    saveBorrows(borrows);
  }
}

/*----- Read/write helpers for each "table" -----*/
function getAccounts() {
  return JSON.parse(localStorage.getItem(DB_KEYS.accounts) || "[]");
}
function saveAccounts(accounts) {
  localStorage.setItem(DB_KEYS.accounts, JSON.stringify(accounts));
}
function findAccount(username) {
  return getAccounts().find(
    (a) => a.username.toLowerCase() === String(username).toLowerCase(),
  );
}
function getBooks() {
  return JSON.parse(localStorage.getItem(DB_KEYS.books) || "[]");
}
function saveBooks(books) {
  localStorage.setItem(DB_KEYS.books, JSON.stringify(books));
}
function findBook(id) {
  return getBooks().find((b) => b.id === id);
}
function getBorrows() {
  return JSON.parse(localStorage.getItem(DB_KEYS.borrows) || "[]");
}
function saveBorrows(borrows) {
  localStorage.setItem(DB_KEYS.borrows, JSON.stringify(borrows));
}

/* Live status of a book, derived from its available copy count */
function bookStatus(book) {
  return book.availableCopies > 0 ? "available" : "borrowed";
}

/* Live status of a borrow record:
   - "returned"/"reserved" are stored directly.
   - "active" records become "overdue" automatically by comparing the
     due date to today — never stored as a fixed label, so it's always
     correct whenever the page is opened. */
function borrowStatus(borrow) {
  if (borrow.status === "returned") return "returned";
  if (borrow.status === "reserved") return "reserved";
  const due = new Date(borrow.dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today ? "overdue" : "active";
}

function formatDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/* Same as formatDate, but includes the time — used for the reservation
   pickup deadline specifically, since "48 hours from now" lands at a
   precise moment, not just some point during a given day. */
function formatDateTime(isoString) {
  const d = new Date(isoString);
  const datePart = formatDate(isoString);
  const timePart = d.toLocaleTimeString("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${timePart}, ${datePart}`;
}

/* The actual moment a reservation will auto-expire, so the UI can show
   it to the student instead of a reservation just silently vanishing
   with no warning once RESERVATION_HOLD_HOURS has passed. */
function reservationDeadline(borrow) {
  const deadline = new Date(borrow.reserveDate);
  deadline.setHours(deadline.getHours() + RESERVATION_HOLD_HOURS);
  return deadline.toISOString();
}

/* ----- Borrowing / returning — the core library actions.
   Because this is a physical library, a click on a webpage can't
   actually hand a book to a student — so borrowing is a two-step
   process, matching how a real hold/reservation system works:

     1. reserveBook()   — a student requests a book online. The
                           copy is set aside (no longer available
                           to others), but no loan has started yet.
     2. confirmPickup()  — a librarian runs this once the student
                           physically shows up and takes the book.
                           THIS is when the 14-day due date starts.
     3. returnBook()     — a librarian runs this once the student
                           physically hands the book back.

   A reservation can also be cancelled (cancelReservation()) if the
   student never shows up, releasing the copy back to the catalog.
----- */

const MAX_BOOKS_PER_STUDENT = 3;
const LOAN_PERIOD_DAYS = 14;
const RESERVATION_HOLD_HOURS = 48;
const OVERDUE_FINE_PER_DAY = 100; // FCFA per day late

/* A day only counts once it has fully ended. This is more fair
   to students, since they get the whole day to bring the book back which could land on sundays.*/
function calculateFine(borrow) {
  if (borrowStatus(borrow) !== "overdue") return 0;
  const [year, month, day] = borrow.dueDate.split("-").map(Number);
  const dueEnd = new Date(year, month - 1, day + 1);
  const due = new Date(borrow.dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysLate = Math.floor((today - due) / (1000 * 60 * 60 * 24));
  return daysLate * OVERDUE_FINE_PER_DAY;
}

function heldBorrowsFor(username) {
  return getBorrows().filter(
    (b) =>
      b.username === username &&
      (b.status === "active" || b.status === "reserved"),
  );
}

function reserveBook(username, bookId) {
  const books = getBooks();
  const book = books.find((b) => b.id === bookId);
  if (!book) return { ok: false, reason: "Book not found." };
  if (book.availableCopies <= 0)
    return { ok: false, reason: "No copies available right now." };

  const alreadyHas = getBorrows().some(
    (b) =>
      b.username === username &&
      b.bookId === bookId &&
      (b.status === "active" || b.status === "reserved"),
  );
  if (alreadyHas)
    return {
      ok: false,
      reason: "You already have this book, or a pending reservation for it.",
    };
  const hasOverdueBook = getBorrows().some(
    (b) => b.username === username && borrowStatus(b) === "overdue",
  );
  if (hasOverdueBook) {
    return {
      ok: false,
      reason:
        "You have an overdue book. Please return it before reserving another.",
    };
  }

  if (heldBorrowsFor(username).length >= MAX_BOOKS_PER_STUDENT) {
    return {
      ok: false,
      reason: `You already have ${MAX_BOOKS_PER_STUDENT} books borrowed or reserved. Return one first.`,
    };
  }

  // Set the copy aside immediately, so someone else can't reserve
  book.availableCopies -= 1;
  saveBooks(books);

  const borrows = getBorrows();
  borrows.push({
    id: "br" + Date.now(),
    bookId,
    username,
    // Full timestamp so the 48-hour pickup window in expireStaleReservations() can be measured precisely
    reserveDate: new Date().toISOString(),
    borrowDate: null,
    dueDate: null,
    returnDate: null,
    status: "reserved",
  });
  saveBorrows(borrows);
  return { ok: true };
}

/* Librarian action: the student has physically arrived and taken
   the book. Starts the real 14-day loan period from today. */
function confirmPickup(borrowId) {
  const borrows = getBorrows();
  const record = borrows.find((b) => b.id === borrowId);
  if (!record || record.status !== "reserved") {
    return { ok: false, reason: "Reservation not found." };
  }

  const today = new Date();
  const due = new Date(today);
  due.setDate(due.getDate() + LOAN_PERIOD_DAYS);

  record.status = "active";
  record.borrowDate = today.toISOString().slice(0, 10);
  record.dueDate = due.toISOString().slice(0, 10);
  saveBorrows(borrows);
  return { ok: true };
}

/* Librarian (or student) action: cancel a reservation that was
   never picked up. Since the book never actually left the library,
   this removes the record entirely rather than marking it "returned"
   — nothing was borrowed, so there's nothing to return. */
function cancelReservation(borrowId) {
  const borrows = getBorrows();
  const record = borrows.find((b) => b.id === borrowId);
  if (!record || record.status !== "reserved") {
    return { ok: false, reason: "Reservation not found." };
  }

  saveBorrows(borrows.filter((b) => b.id !== borrowId));

  const books = getBooks();
  const book = books.find((b) => b.id === record.bookId);
  if (book) {
    book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
    saveBooks(books);
  }
  return { ok: true };
}

/* Automatic version of cancelReservation() — there's no real server to run this on a
   timer, so it just runs whenever any page loads (see call below). */
function expireStaleReservations() {
  const borrows = getBorrows();
  const cutoff = Date.now() - RESERVATION_HOLD_HOURS * 60 * 60 * 1000;

  const expired = borrows.filter(
    (b) =>
      b.status === "reserved" && new Date(b.reserveDate).getTime() < cutoff,
  );
  if (expired.length === 0) return;

  const books = getBooks();
  expired.forEach((record) => {
    const book = books.find((b) => b.id === record.bookId);
    if (book)
      book.availableCopies = Math.min(
        book.totalCopies,
        book.availableCopies + 1,
      );
  });
  saveBooks(books);

  const expiredIds = new Set(expired.map((b) => b.id));
  saveBorrows(borrows.filter((b) => !expiredIds.has(b.id)));
}

function returnBook(borrowId) {
  const borrows = getBorrows();
  const record = borrows.find((b) => b.id === borrowId);
  if (!record || record.status !== "active") {
    return { ok: false, reason: "This book isn't currently on loan." };
  }

  record.status = "returned";
  record.returnDate = new Date().toISOString().slice(0, 10);
  saveBorrows(borrows);

  const books = getBooks();
  const book = books.find((b) => b.id === record.bookId);
  if (book) {
    book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
    saveBooks(books);
  }
  return { ok: true };
}

seedDatabase();
expireStaleReservations();
