# FCSS Library Management System

This is a browser-based library management system for my high school, Franky Comprehensive Secondary School (FCSS), where students can search for books, borrow them, and read books online. Everything runs in the browser, using localStorage to store accounts, books, and borrow records.

## Why I Made This

FCSS already had a library, but it wasn't easy to use. Books were scattered, hard to search, and it felt more like a shelf of textbooks than somewhere you'd want to sit and read. I started reading myself only a month ago, after realizing my English needed work, and _Atomic Habits_ was the book that made me enjoy reading for the first time. I built this because I believe an organized, easy-to-search library makes it simple for students to explore and find a book that actually interests them, so more people get to enjoy reading during high school.

---

## Screenshots

A quick look at how the different pages actually turned out:

**Librarian Dashboard**
![Librarian Dashboard](librarian_dashboard.png)

**Student Home**
![Student Home](student_home.png)

**Physical Book Catalog**
![Physical Book Catalog](physical_catalog.png)

**Online Book Collection**
![Online Book Collection](online_catalog.png)

**Student Profile**
![Student Profile](student_profile.png)

**Mobile View**
![Mobile View](mobile_view.png)

---

## How It Was Made

- Students can search the catalog, reserve books, track what they've borrowed, and explore online books.
- Librarians confirm pickups, mark returns, manage the catalog, and manage accounts. Every action from one side shows up on the other. A student reserving a book creates work for a librarian to confirm. A librarian confirming a return updates what the student sees on their own profile.
- Borrowing mimics a real library. A student can't receive a physical book just by clicking a button, so borrowing happens in real steps. A student reserves a book first. A librarian confirms pickup once they physically arrive, and that's when the real 14-day loan actually starts. A librarian marks it returned once it comes back. A reservation left uncollected for 48 hours releases on its own.
- Student usernames are built from class, stream, and number, like `F5A12` for Form 5, stream A, student number 12. See Known Limitations below for a real tradeoff this creates.
- Every book gets a shelf number based loosely on the real Dewey Decimal system, a subject code plus the author's surname. It's generated automatically, checked first against keywords in the title, falling back to genre if nothing matches.

---

## What I Made It With

- HTML, CSS, and JavaScript, no frameworks or libraries
- `localStorage` used as a stand-in database, no backend or real server
- VS Code, with the Live Server extension for testing locally
- Browser DevTools for debugging
- AI-generated images for some of the background photos (the profile page banner, for example)
- Claude AI and GitHub Copilot, for some code and debugging (more detail in AI Disclosure below)

---

## Demo Accounts

| Role      | Username   | Password        |
| --------- | ---------- | --------------- |
| Student   | `F5A12`    | `Student@123`   |
| Student   | `F3B35`    | `Student@123`   |
| Librarian | `L001Elad` | `Librarian@123` |

---

## Deployment

The site is deployed with Vercel. Any static hosting service works for this project: Vercel, Netlify, GitHub Pages, or similar.

---

## Known Limitations

- Passwords are stored in plain text. Fine for a demo, but would need to change before this ran anywhere real.
- All data lives in one browser's storage. There's no shared server, so changes made on one computer don't show up on another.
- There's no separate IT Manager role yet. Right now the librarian also creates accounts and resets passwords, tasks that would likely belong to a different role in a bigger deployment.
- Student usernames can repeat across years. They're built from class, stream, and number, and that same combination comes up again once a new student fills the same class slot the following year. One idea was tagging the username with the year it was created, but that has a flaw too: once a student moves up a class, the username would still describe their old one, permanently. See `generateStudentUsername()` in `data.js`.

---

## Where People Can Contribute

A few specific areas that could use work if you want to contribute:

- Persistent fines. `calculateFine()` in `data.js` recalculates live and resets once a book is returned, nothing gets saved.
- Separate IT Manager role. `librarian.js` currently handles both library duties and account admin. These should probably be split.
- The username collision problem. See Known Limitations above, and `generateStudentUsername()` in `data.js`.
- Automatic class promotion. A student's class label is just a stored field, a librarian has to update it by hand.

---

## AI Disclosure

- The design and styles of the project were made by me.
- Testing and sorting out flaws on DevTools was done by me.
- Claude AI helped in debugging the JavaScript files.
- Claude AI also helped implement new functionality like overdue fines and photo upload & initials.
- GitHub Copilot's inline suggestions helped improve coding efficiency.

---

## Credits

Built by Leblanc Tsane
