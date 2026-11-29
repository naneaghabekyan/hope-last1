"use strict";

/* =====================================================================
   HOPE charity website: one script shared by every page.
   How it works:
   1. DATA      - the programs and demo donations live here (edit once, every page updates)
   2. HELPERS   - small tools used by many pages
   3. SHARED    - header, footer and call-to-action are built here, not copied into each page
   4. PAGES     - one function per page; the <body data-page="..."> tells us which to run
   ===================================================================== */

/* ---------- 1. DATA ---------- */
// Each program: cat = filter group, tag = label on the card, done = completed project
const programs = [
  { id: "after-school", title: "After-School Learning Centers", cat: "education", tag: "Education", desc: "Quality education and a safe space for children in rural communities.", raised: 12000, goal: 20000, img: "education" },
  { id: "child-health", title: "Children’s Health Support", cat: "healthcare", tag: "Healthcare", desc: "Providing essential care and medical treatment for children in need.", raised: 8500, goal: 15000, img: "health" },
  { id: "food", title: "Food Assistance for Families", cat: "families", tag: "Support for families", desc: "Delivering food packages to vulnerable families across Armenia.", raised: 14250, goal: 25000, img: "food" },
  { id: "infrastructure", title: "Community Infrastructure", cat: "community", tag: "Community development", desc: "Improving basic infrastructure for stronger, more resilient communities.", raised: 8300, goal: 16000, img: "community" },
  { id: "emergency", title: "Emergency Relief", cat: "emergency", tag: "Emergency relief", desc: "Providing urgent assistance to communities affected by natural disasters and crisis.", raised: 18000, goal: 30000, img: "emergency" },
  { id: "youth", title: "Youth Development", cat: "community", tag: "Youth development", desc: "Empowering young people through education and community projects.", raised: 10500, goal: 20000, img: "youth" },
  { id: "scholarships", title: "Scholarships for Rural Students", cat: "education", tag: "Education", desc: "Helping talented students access higher education.", raised: 24600, goal: 40000, img: "scholarship", days: 18, supporters: 73,
    about: "We provide scholarships to talented students from rural and underserved communities, helping them pursue higher education and unlock their potential.",
    long: "This program supports promising students from rural and financially disadvantaged families by providing scholarships, mentorship and learning resources. Our goal is to give them the opportunity to continue their education and become future leaders who contribute to the development of their communities.", who: "Motivated students from rural and underserved communities across Armenia, particularly those who demonstrate academic excellence and a strong commitment to personal and community development.", group: "High school and university students",
    info: [["Tuition support", "Covering full or partial tuition fees"], ["Learning resources", "Access to books, courses and equipment"], ["Mentorship", "Guidance from professionals"], ["Long-term impact", "Empowering future leaders"]] },
  { id: "digital-skills", title: "Digital Skills for Youth", cat: "education", tag: "Education", desc: "Providing technology education and future-ready skills.", raised: 4200, goal: 10000, img: "digital" },
  { id: "teachers", title: "Teacher Training Program", cat: "education", tag: "Education", desc: "Training and tools for teachers in village schools.", raised: 6400, goal: 12000, img: "about-library" },
  { id: "library", title: "School Library Renovation", cat: "education", tag: "Education", desc: "New books and furniture for village school libraries.", raised: 12000, goal: 12000, img: "about-library", done: true },
  { id: "winter", title: "Winter Warmth Packages", cat: "families", tag: "Support for families", desc: "Heating and warm clothing for families in mountain villages.", raised: 8000, goal: 8000, img: "food", done: true },
];

const donations = [
  { date: "2026-10-14", title: "Education for Every Child", program: "after-school", img: "education", type: "Monthly", amount: 10 },
  { date: "2026-09-03", title: "Healthcare for Communities", program: "child-health", img: "health", type: "Monthly", amount: 10 },
  { date: "2026-08-12", title: "Support for Vulnerable Families", program: "food", img: "food", type: "One-time", amount: 30 },
  { date: "2026-06-01", title: "Community Development", program: "infrastructure", img: "community", type: "One-time", amount: 15 },
  { date: "2026-05-15", title: "Digital Skills For Youth", program: "digital-skills", img: "digital", type: "One-time", amount: 5 },
];

// The starting list of monthly donations. The live list is kept in the browser (see getMonthly below)
const defaultMonthly = [
  { id: "1", title: "Education for Every Child", amount: 10, next: "Nov 15, 2026" },
  { id: "2", title: "Healthcare for Communities", amount: 10, next: "Nov 22, 2026" },
];
const getMonthly = () => {
  try { const saved = JSON.parse(localStorage.getItem("hopeMonthly")); if (Array.isArray(saved)) return saved; } catch (e) {}
  return defaultMonthly.map((m) => ({ ...m }));
};
const saveMonthly = (list) => localStorage.setItem("hopeMonthly", JSON.stringify(list));

/* ---------- 2. HELPERS ---------- */
const $ = (selector, root = document) => root.querySelector(selector);          // find one element
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]; // find many
const money = (n) => "$" + Number(n).toLocaleString("en-US");
const percent = (p) => Math.round((p.raised / p.goal) * 100);
const param = (name) => new URLSearchParams(location.search).get(name);        // reads ?name=value from the URL
const formatDate = (iso) => new Date(iso + "T00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

// Icons: write <i data-icon="heart"></i> in HTML and it becomes an SVG
const paths = {
  arrow: "M5 12h14M13 6l6 6-6 6", back: "M19 12H5M11 6l-6 6 6 6", heart: "M12 20s-7-4.500-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.500-7 10-7 10z",
  book: "M3 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z", users: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M17 11a2.500 2.500 0 1 0 0-5M17 15c2.500 0 4 1.500 4 4",
  leaf: "M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19l8-8", kit: "M4 8h16v11H4zM9 8V5h6v3M12 11v5M9.500 13.500h5", user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-4 4-6 8-6s8 2 8 6",
  check: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6", globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2", calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", hand: "M3 14l4-1 5 2 6-3a1.500 1.500 0 0 1 1.500 2.500L13 19H7l-4-2z",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2 2M16.400 16.400l2 2M5.600 18.400l2-2M16.400 7.600l2-2",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6", phone: "M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  pin: "M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", chat: "M4 5h16v11H9l-5 4z", shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
  cap: "M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5", chart: "M3 20h18M6 16l4-5 3 3 5-7", doc: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
  camera: "M4 8h4l2-3h4l2 3h4v11H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5", link: "M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.700.400-1 .900-1 1.700M12 17h.01", timer: "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4M9 2h6", list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01", card: "M3 6h18v12H3zM3 10h18", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  facebook: "M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z", instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  linkedin: "M4 9h4v11H4zM6 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM10 9h4v2c1-2 6-3 6 2v7h-4v-6c0-3-3-2-2 0v6h-4z", youtube: "M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM10 9l5 3-5 3z",
  down: "M6 9l6 6 6-6", grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", sprout: "M12 21v-9M12 12c0-4-3-6-6-6 0 4 2 6 6 6zM12 14c0-3 2-5 6-5 0 3-2 5-6 5z",
};
const icon = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const drawIcons = () => $$("[data-icon]").forEach((el) => (el.outerHTML = icon(el.dataset.icon)));

// A small message at the bottom of the screen
function toast(message) {
  const box = document.createElement("div");
  box.className = "toast";
  box.textContent = message;
  document.body.append(box);
  setTimeout(() => box.remove(), 2600);
}

// Chip buttons: one is "on" at a time; calls onPick with the chip's data-value
function chipGroup(selector, onPick) {
  const chips = $$(selector);
  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.toggle("on", c === chip));
      onPick(chip.dataset.value);
    })
  );
}

// Form checking: shows a red message under every field that is wrong
function validate(form) {
  let allGood = true;
  $$("input[required], select[required], textarea[required]", form).forEach((field) => {
    let message = "";
    const value = field.value.trim();
    if (!value) message = "This field is required.";
    else if (field.type === "email" && !/^\S+@\S+\.\S+$/.test(value)) message = "Enter a valid email, like name@example.com.";
    else if (field.type === "number" && Number(value) < 1) message = "Enter an amount of at least $1.";
    else if (field.dataset.digits && value.replace(/\D/g, "").length < field.dataset.digits) message = `Enter all ${field.dataset.digits} digits.`;

    const anchor = field.closest(".field") || field; // icon fields are wrapped in a .field box
    let box = anchor.nextElementSibling;
    if (!box || !box.classList.contains("error")) {
      box = document.createElement("div");
      box.className = "error";
      anchor.after(box);
    }
    box.textContent = message;
    field.classList.toggle("bad", Boolean(message));
    if (message) allGood = false;
  });
  return allGood;
}

function handleForm(form, onValid) {
  form.noValidate = true; // we show our own messages instead of the browser's
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (validate(form)) onValid();
  });
}

/* ---------- 3. SHARED: header, sidebar, call-to-action, footer ---------- */
const demoUser = { name: "Anna Manukyan", email: "anna@gmail.com" };
const user = JSON.parse(localStorage.getItem("hopeUser") || "null"); // null = signed out
const initials = demoUser.name.split(" ").map((w) => w[0]).join("");

function renderHeader() {
  const here = (location.pathname.split("/").pop() || "index.html") + location.search;
  const links = [["about.html", "About Us"], ["programs.html", "Programs"], [null, "Volunteering"], ["contact.html", "Contact Us"]] // null = no page yet;
  const account = user
    ? `<details class="account"><summary aria-label="Account menu"><span class="avatar">${icon("user")}</span>${icon("down")}</summary>
         <div><a href="history.html">Donation history</a><a href="settings.html">Settings</a><button id="signout">Sign out</button></div></details>`
    : `<a href="#" id="signin">Sign In</a>`;

  $("#site-header").className = "site-header";
  $("#site-header").innerHTML = `<div class="wrap">
    <a class="logo" href="index.html">HOPE</a>
    <button class="menu-btn" aria-label="Open menu">☰</button>
    <nav class="nav">
      ${links.map(([href, text]) => (href ? `<a href="${href}" class="${href === here ? "current" : ""}">${text}</a>` : `<a>${text}</a>`)).join("")}
      ${user ? "" : account}
      <a class="btn btn-yellow" href="donate.html">Donate</a>
      <span class="lang">${icon("globe")} En</span>
      ${user ? account : ""}
    </nav></div>`;

  $(".menu-btn").onclick = () => $(".nav").classList.toggle("open");
  if ($("#signin")) $("#signin").onclick = (e) => { e.preventDefault(); localStorage.setItem("hopeUser", JSON.stringify(demoUser)); localStorage.removeItem("hopeMonthly"); location.href = "history.html"; };
  if ($("#signout")) $("#signout").onclick = () => { localStorage.removeItem("hopeUser"); location.href = "index.html"; };
}

function renderSidebar() {
  const box = $("#sidebar");
  if (!box) return;
  const active = { history: "history", monthly: "monthly", manage: "monthly", settings: "settings" }[document.body.dataset.page];
  const item = (id, href, ico, text) => `<a ${href ? `href="${href}"` : ""} class="${id === active ? "current" : ""}">${icon(ico)} ${text}</a>`;
  box.innerHTML = `<div class="who"><span class="avatar">${active === "settings" ? initials : icon("user")}</span><div><b>${active === "settings" ? "" : demoUser.name}</b>${demoUser.email}</div></div>
    ${item("history", "history.html", "clock", "Donation history")}${item("monthly", "monthly.html", "calendar", "Monthly donations")}
    ${item("vol", null, "hand", "My volunteering")}<hr>${item("settings", "settings.html", "settings", "Settings")}`;
}

function renderFooter() {
  const isPrivate = document.body.dataset.private;
  const light = document.body.dataset.footer === "light"; // the single program page uses the light footer
  const cta = $("#site-cta");
  if (light) cta.remove();
  else {
    cta.className = "cta";
    cta.innerHTML = `<div class="wrap"><h2>${icon("sprout")} Be part of a kinder, stronger Armenia</h2>
      <p>Your support helps us create opportunities and brighter futures for those who need it most.</p>
      ${isPrivate || document.body.dataset.cta === "none" ? "" : `<a class="btn" href="donate.html">Make a donation ${icon("arrow")}</a>`}</div>`;
  }
  const social = `<div class="social"><a href="#" aria-label="Facebook">${icon("facebook")}</a><a href="#" aria-label="Instagram">${icon("instagram")}</a><a href="#" aria-label="LinkedIn">${icon("linkedin")}</a><a href="#" aria-label="YouTube">${icon("youtube")}</a></div>`;
  const footer = $("#site-footer");
  footer.className = light ? "footer light" : "footer";
  footer.innerHTML = light
    ? `<div class="wrap pd"><div class="cols">
        <div><h3>Hope</h3><p>We support people, empower communities, and create opportunities for a better tomorrow.</p></div>
        <div><h4>Quick Links</h4><nav><a href="about.html">About Us</a><a>Volunteering</a><a href="programs.html">Programs</a><a href="contact.html">Contact Us</a></nav></div>
        <div><h4>Follow Us</h4>${social}</div>
        <div class="motto">Small acts<br>create big change<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg></div></div></div>`
    : `<div class="wrap"><div class="cols">
        <div><h3>Hope</h3><p class="tag-line">People. Communities. Brighter Futures.</p>
          <p>We believe in a more inclusive and empowered Armenia, where every person has the opportunity to grow and thrive.</p>${social}</div>
        <nav><a href="about.html">About Us</a><a href="programs.html">Programs</a><a>Volunteering</a><a href="contact.html">Contact Us</a></nav>
        <div class="upd"><h3>Get updates</h3><p>Subscribe to our newsletter to receive news about our programs and upcoming opportunities.</p>
          <form class="signup" id="newsletter"><input type="email" placeholder="Your email" aria-label="Your email" required><button aria-label="Subscribe">${icon("arrow")}</button></form></div></div>
      <div class="bottom"><span>© 2026 Hope. All rights reserved.</span><span><a href="#">Privacy Policy</a><a href="#">Terms of Use</a></span></div></div>`;

  const form = $("#newsletter");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("input", e.target);
    if (/^\S+@\S+\.\S+$/.test(input.value)) { toast("Thank you for subscribing!"); e.target.reset(); }
    else toast("Please enter a valid email address.");
  });
}

// One program card. look = "card" (home page) or "pcard" (programs page, photo touches the edges + category tag)
function programCard(p, look = "pcard") {
  const pct = percent(p);
  const link = `program.html?id=${p.id}`;
  const buttons = p.done
    ? `<a class="btn btn-out btn-sm" href="${link}">View details</a>`
    : `<a class="btn btn-sm" href="donate.html?program=${p.id}">Donate</a><button type="button" class="btn btn-out btn-sm">Volunteer</button>`;
  const tag = look === "pcard" ? `<span class="tag tag-${p.tagClass || p.cat}">${p.tag}</span>` : "";
  return `<article class="${look}">
    <a href="${link}"><img src="images/${p.img}.jpg" alt="${p.title}"></a>${tag}
    <div class="body"><h3><a href="${link}">${p.title}</a></h3><p class="desc">${p.desc}</p></div>
    <div class="funds"><div class="meta"><span>${money(p.raised)} raised of ${money(p.goal)}</span><span>${pct}%</span></div>
      <div class="progress"><i style="width:${pct}%"></i></div></div>
    <div class="buttons">${buttons}</div></article>`;
}

/* ---------- 4. PAGES: one function per page ---------- */
const pages = {
  home() {
    const slider = $("#slider");
    const dots = $("#dots");
    const step = () => slider.firstElementChild.offsetWidth + 33; // one card + the gap
    const updateDots = () => $$("i", dots).forEach((d, n) => d.classList.toggle("on", n === Math.round(slider.scrollLeft / step())));
    const show = (cat) => {
      const list = programs.filter((p) => !p.done && p.cat === cat);
      slider.innerHTML = list.map((p) => programCard(p, "card")).join("");
      slider.scrollLeft = 0;
      dots.innerHTML = list.length > 3 ? list.map((_, n) => `<i data-n="${n}"></i>`).join("") : "";
      updateDots();
    };
    show("education");
    chipGroup("#areas .chip", show);
    slider.addEventListener("scroll", updateDots);
    dots.addEventListener("click", (e) => e.target.dataset.n && slider.scrollTo({ left: e.target.dataset.n * step(), behavior: "smooth" }));
    $("#prev").onclick = () => slider.scrollBy({ left: -step(), behavior: "smooth" });
    $("#next").onclick = () => slider.scrollBy({ left: step(), behavior: "smooth" });
  },

  programs() {
    let status = param("status") === "completed" ? "done" : "active";
    let cat = "all";
    let showAll = false;
    $("#more").onclick = () => { showAll = true; draw(); };
    const draw = () => {
      const list = programs.filter((p) => Boolean(p.done) === (status === "done") && (cat === "all" || p.cat === cat));
      const shown = showAll ? list : list.slice(0, 6); // the design shows 6 cards; the rest open with the button
      $("#grid").innerHTML = shown.map((p) => programCard(p, "pcard")).join("") || "<p>No programs here yet.</p>";
      $("#more").hidden = shown.length === list.length;
    };
    $$("#status .chip").forEach((b) => b.classList.toggle("on", b.dataset.value === status));
    chipGroup("#status .chip", (value) => { status = value; showAll = false; draw(); });
    chipGroup("#filters .chip", (value) => { cat = value; showAll = false; draw(); });
    draw();
  },

  program() {
    const p = programs.find((x) => x.id === param("id")) || programs[1];
    const pct = percent(p);
    const info = p.info || [["Direct support", "Your gift reaches people in need"], ["Local partners", "Work with trusted communities"], ["Open reports", "See how funds are used"], ["Lasting impact", "Building a brighter future"]];
    const infoIcons = ["cap", "book", "users", "chart"];
    document.title = p.title + " · Hope";
    $("#content").innerHTML = `
      <p class="crumbs">Home<span>›</span>Programs<span>›</span>${p.tag}<span>›</span><b>${p.title}</b></p>
      <div class="detail"><div>
        <div class="top">
          <div class="top-photo"><img src="images/${p.img}.jpg" alt="${p.title}">
            <svg class="sun" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="22"/><path d="M60 8v14M60 98v14M8 60h14M98 60h14M24 24l10 10M86 86l10 10M24 96l10-10M86 34l10-10"/></svg>
            <p class="motto">${p.cat === "education" ? "Education today, brighter tomorrows" : "Small acts, big change"}</p></div>
          <div class="top-text"><span class="tag">${icon("book")} ${p.tag}</span><h1>${p.title}</h1><p>${p.about || p.desc}</p>
            <div class="meta-row"><span>${icon("pin")}Across Armenia</span><span>${icon("users")}${p.group || "Communities in need"}</span></div></div></div>
        <div class="panel row"><span class="icon-box">${icon("doc")}</span><div><h2>About the Program</h2>
          <p>${p.long || p.desc + " Every donation goes directly to the people and communities we serve, with regular updates on how funds are used."}</p></div></div>
        <div class="panel row"><span class="icon-box">${icon("hand")}</span><div><h2>Key Information</h2>
          <div class="info">${info.map(([t, d], n) => `<div><span class="icon-box">${icon(infoIcons[n])}</span><div><b>${t}</b><small>${d}</small></div></div>`).join("")}</div></div></div>
        <div class="panel row"><span class="icon-box">${icon("users")}</span><div><h2>Who We Support</h2>
          <p>${p.who || "Families and communities across Armenia who need support the most, especially those who are far from big cities and have fewer opportunities."}</p></div></div></div>
      <aside>
        <div class="side-card"><h3>Funds Raised</h3>
          <div class="row-between" style="align-items:flex-end;margin-top:12px"><span class="big">${money(p.raised)}</span><span class="goal">Goal<b>${money(p.goal)}</b></span></div>
          <div class="progress" style="margin-top:12px"><i style="width:${pct}%"></i></div><p class="goal" style="margin-top:6px"><b>${pct}%</b></p>
          <div class="small-row"><span>${icon("timer")}${p.done ? "Completed" : (p.days || 30) + " days left"}</span><span>${icon("users")}${p.supporters || 40} supporters</span></div>
          ${p.done ? "" : `<div class="stack"><a class="btn btn-block" href="donate.html?program=${p.id}">${icon("heart")} Donate Now</a>
          <button type="button" class="btn btn-out btn-block">${icon("hand")} Become a Volunteer</button></div>`}</div>
        <div class="side-card"><h3>Program Details</h3><div class="dl">
          <div><span class="icon-box">${icon("calendar")}</span><b>Duration</b><span>Sep 2024 – Aug 2025</span></div>
          <div><span class="icon-box">${icon("target")}</span><b>Target Group</b><span>${p.group || "Communities in need"}</span></div>
          <div><span class="icon-box">${icon("pin")}</span><b>Location</b><span>Across Armenia</span></div>
          <div><span class="icon-box">${icon("layers")}</span><b>Support Type</b><span>Financial support · Mentorship · Educational resources</span></div>
          <div><span class="icon-box">${icon("user")}</span><b>Organized by</b><span>Hope Foundation</span></div>
          <div><span class="icon-box">${icon("link")}</span><b>Contact</b><span>info@hope.am</span></div></div></div></aside></div>`;
  },

  donate() {
    const state = { freq: "Monthly", program: param("program") || "", amount: 100 };
    const select = $("#program");
    const amount = $("#amount");
    select.innerHTML = `<option value="">Select a program</option>` + programs.filter((p) => !p.done).map((p) => `<option value="${p.id}">${p.title}</option>`).join("");
    select.value = state.program;
    amount.value = state.amount;

    const syncProgram = (id) => { state.program = id; select.value = id; $$(".thumb").forEach((t) => t.classList.toggle("on", t.dataset.value === id)); };
    const syncAmount = (value) => { state.amount = value; amount.value = value; $$("#amounts .pill").forEach((c) => c.classList.toggle("on", c.dataset.value === String(value))); };
    syncProgram(state.program);
    syncAmount(state.amount);

    chipGroup("#freq .pill", (v) => { state.freq = v; $("#freq-note").hidden = v !== "Monthly"; });
    select.onchange = () => syncProgram(select.value);
    $$("#amounts .pill").forEach((c) => c.addEventListener("click", () => (c.dataset.value === "other" ? (amount.value = "", amount.focus()) : syncAmount(c.dataset.value))));
    amount.oninput = () => syncAmount(amount.value);

    handleForm($("#donate-form"), () => {
      const chosen = programs.find((p) => p.id === select.value);
      sessionStorage.setItem("donation", JSON.stringify({ program: chosen.title, freq: state.freq, amount: Number(amount.value) }));
      location.href = "payment.html";
    });
  },

  payment() {
    const donation = JSON.parse(sessionStorage.getItem("donation") || "null");
    if (!donation) return location.replace("donate.html"); // nothing chosen yet
    $("#s-program").textContent = donation.program;
    $("#s-freq").textContent = donation.freq;
    $("#s-amount").textContent = money(donation.amount);
    $("#pay-label").textContent = `Donate ${money(donation.amount)}`;

    // Make the card fields easier to read as the person types
    $("#card").oninput = (e) => (e.target.value = e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim());
    $("#expiry").oninput = (e) => { const d = e.target.value.replace(/\D/g, "").slice(0, 4); e.target.value = d.length > 2 ? d.slice(0, 2) + " / " + d.slice(2) : d; };

    handleForm($("#pay-form"), () => {
      sessionStorage.removeItem("donation"); // card details are never stored
      $("#pay-card").innerHTML = `<div class="done"><span class="avatar">${icon("check")}</span><h1>Thank you!</h1>
        <p>Your ${donation.freq.toLowerCase()} gift of ${money(donation.amount)} to ${donation.program} will make a real difference.</p><br>
        <a class="btn" href="programs.html">See more programs</a></div>`;
    });
  },

  contact() {
    if (param("topic")) $("#topic").value = param("topic");
    handleForm($("#contact-form"), () => { toast("Thank you! We will get back to you soon."); $("#contact-form").reset(); });
  },

  history() {
    const draw = (order) => {
      const sorted = [...donations].sort((a, b) => (order === "old" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));
      $("#rows").innerHTML = sorted.map((d) => `<div class="trow"><span>${formatDate(d.date)}</span>
        <span class="thumb-sm"><img src="images/${d.img}.jpg" alt="">${d.title}</span><span>${d.type}</span><b>${d.amount} $</b>
        <a href="program.html?id=${d.program}" class="link" style="font-size:14px">View details ${icon("arrow")}</a><span title="Receipt">${icon("doc")}</span></div>`).join("");
    };
    $("#sort").onchange = (e) => draw(e.target.value);
    draw("new");
  },

  monthly() {
    const list = getMonthly();
    $("#count").textContent = list.length === 1 ? "1 program" : `${list.length} programs`;
    $("#list").innerHTML = list.length
      ? list.map((m) => `<div class="mcard"><h3>${m.title}</h3><span class="status">● Active</span>
          <small style="margin:0">${m.amount} $ / month</small><span></span>
          <div><small>Next payment</small><b style="color:var(--navy)">${m.next}</b></div>
          <a class="btn btn-out btn-sm" href="manage.html?id=${m.id}">Manage ${icon("arrow")}</a></div>`).join("")
      : `<p style="margin-top:30px">You have no active monthly donations.</p>`;
  },

  manage() {
    const list = getMonthly();
    const m = list.find((x) => x.id === param("id"));
    if (!m) return location.replace("monthly.html"); // this donation was cancelled (or never existed)
    $("#m-title").textContent = m.title;
    $("#m-next").textContent = `Next payment: ${m.next}`;
    const amount = $("#m-amount");
    const showLine = () => ($("#m-line").textContent = `${m.amount} $ / month`);
    const sync = (value) => { amount.value = value; $$("#m-amounts .pill").forEach((c) => c.classList.toggle("on", c.dataset.value === String(value))); };
    // save a new monthly amount in the browser
    const update = (value) => {
      if (Number(value) < 1) return toast("Enter an amount of at least $1.");
      m.amount = Number(value);
      saveMonthly(list);
      sync(m.amount);
      showLine();
      toast("Your monthly amount was updated.");
    };
    showLine();
    sync(m.amount);
    $$("#m-amounts .pill").forEach((c) => c.addEventListener("click", () => (c.dataset.value === "other" ? (amount.value = "", amount.focus()) : update(c.dataset.value))));
    amount.onchange = () => update(amount.value);
    $("#m-cancel").onclick = () => {
      if (!confirm("Cancel this monthly donation?")) return;
      saveMonthly(list.filter((x) => x.id !== m.id)); // remove it from the saved list
      toast("Monthly donation cancelled.");
      setTimeout(() => (location.href = "monthly.html"), 1000);
    };
  },

  settings() {
    handleForm($("#settings-form"), () => toast("Your changes were saved."));
  },
};

/* ---------- START: run everything when the page loads ---------- */
if (document.body.dataset.private && !user) location.replace("index.html"); // account pages need a signed-in user
else {
  renderHeader();
  renderSidebar();
  renderFooter();
  const run = pages[document.body.dataset.page];
  if (run) run();
  drawIcons();
}
