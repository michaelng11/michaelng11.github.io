const header = document.querySelector(".site-header");
const nav = document.querySelector("#navigation");
const menuToggle = document.querySelector(".menu-toggle");

function toggleMenu(open) {
  nav.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuToggle.addEventListener("click", event => {
  const open = !nav.classList.contains("is-open");
  toggleMenu(open);
  if (open && event.detail === 0) nav.querySelector("a").focus();
});
document.addEventListener("click", event => {
  if (!event.target.closest(".menu-toggle")) toggleMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) {
    toggleMenu(false);
    menuToggle.focus();
  }
});
header.addEventListener("focusout", event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) toggleMenu(false);
});

const sections = [...document.querySelectorAll("main > section")];
const links = nav.querySelectorAll("a");
function updateNavigation() {
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? sections.at(-1) : sections.filter(section =>
    section.getBoundingClientRect().top < window.innerHeight * .35
  ).at(-1);
  for (const link of links) {
    if (link.hash === "#" + active?.id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
updateNavigation();
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("pending");
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll("[data-reveal]").forEach(element => {
    if (element.getBoundingClientRect().top >= innerHeight) {
      element.classList.add("pending");
      observer.observe(element);
    }
  });
}

// Native scroll snapping also supports swiping, trackpads and keyboard focus.
const rail = document.querySelector(".project-grid");
const cards = [...rail.querySelectorAll(".project-card")];
const previous = document.querySelector(".previous");
const next = document.querySelector(".next");
const current = document.querySelector("#current");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const number = index => String(index).padStart(2, "0");
document.querySelector("#total").textContent = number(cards.length);

let selected = 0;
function selectProject(index) {
  selected = index;
  current.textContent = number(index + 1);
  previous.disabled = index === 0;
  next.disabled = index === cards.length - 1;
}

function goToProject(index) {
  selectProject(index);
  const card = cards[index].getBoundingClientRect();
  const center = rail.getBoundingClientRect().left + rail.clientWidth / 2;
  rail.scrollTo({
    left: rail.scrollLeft + card.left + card.width / 2 - center,
    behavior: reduceMotion.matches ? "instant" : "smooth",
  });
}
previous.addEventListener("click", () => goToProject(selected - 1));
next.addEventListener("click", () => goToProject(selected + 1));

function syncProjects() {
  // At either end the first and last cards can only snap to the gutter.
  if (rail.scrollLeft <= 1) return selectProject(0);
  if (rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1) return selectProject(cards.length - 1);
  const center = rail.getBoundingClientRect().left + rail.clientWidth / 2;
  const distances = cards.map(card => {
    const box = card.getBoundingClientRect();
    return Math.abs(box.left + box.width / 2 - center);
  });
  selectProject(distances.indexOf(Math.min(...distances)));
}
let scrollTimer;
rail.addEventListener("scroll", () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(syncProjects, 100);
}, { passive: true });
window.addEventListener("resize", syncProjects);
syncProjects();

// The browser traps keyboard focus while a modal is open and restores it on close.
for (const card of cards) {
  const dialog = document.getElementById(card.getAttribute("aria-controls"));
  card.addEventListener("click", () => {
    document.documentElement.classList.remove("pointer-active");
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
}

const copy = document.querySelector("#copy-email");
const statusMessage = document.querySelector("#copy-status");
let resetCopy;
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    clearTimeout(resetCopy);
    const icon = copy.querySelector("use");
    try {
      await navigator.clipboard.writeText(document.querySelector("#email").textContent.trim());
      icon.setAttribute("href", "#check");
      statusMessage.textContent = "Email address copied";
    } catch {
      statusMessage.textContent = "Select the address to copy it manually.";
    }
    resetCopy = setTimeout(() => {
      icon.setAttribute("href", "#copy");
      statusMessage.textContent = "";
    }, 2500);
  });
}

// Leave touch, pen, forced colors and native dialogs to the operating system.
const pointer = window.matchMedia("(hover: hover) and (pointer: fine) and (forced-colors: none)");
const cursor = document.querySelector("#cursor");
const root = document.documentElement;
function hideCursor() { root.classList.remove("pointer-active"); }
document.addEventListener("pointermove", event => {
  if (!pointer.matches || event.pointerType !== "mouse" || document.querySelector("dialog[open]")) {
    hideCursor();
    return;
  }
  // Individual translate applies outside the hover scale, keeping the dot centered.
  cursor.style.translate = `${event.clientX}px ${event.clientY}px`;
  cursor.classList.toggle("over-link", !!event.target.closest("a, button:enabled, label, summary"));
  root.classList.add("pointer-active");
}, { passive: true });
root.addEventListener("pointerleave", hideCursor);
window.addEventListener("blur", hideCursor);
pointer.addEventListener("change", hideCursor);
