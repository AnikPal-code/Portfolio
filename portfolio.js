const clock = document.querySelector("[data-local-time]");
const localTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function updateClock() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = `${localTime.format(now)} IST`;
  window.setTimeout(updateClock, 60_000 - (now.getTime() % 60_000));
}

updateClock();

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const desktopPointer = window.matchMedia(
  "(min-width: 46.0625rem) and (hover: hover) and (pointer: fine)"
);
const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
const contactLink = document.querySelector(".contact-link");

function resetMagnet() {
  contactLink.style.removeProperty("--magnet-x");
  contactLink.style.removeProperty("--magnet-y");
}

contactLink.addEventListener("pointermove", (event) => {
  if (!finePointer.matches || !motion.matches || event.pointerType === "touch") return;

  const bounds = contactLink.getBoundingClientRect();
  const x = event.clientX - bounds.left - bounds.width / 2;
  const y = event.clientY - bounds.top - bounds.height / 2;

  contactLink.style.setProperty("--magnet-x", `${x * 0.22}px`);
  contactLink.style.setProperty("--magnet-y", `${y * 0.35}px`);
});

for (const event of ["pointerleave", "pointercancel", "blur"]) {
  contactLink.addEventListener(event, resetMagnet);
}
finePointer.addEventListener("change", resetMagnet);
motion.addEventListener("change", resetMagnet);

const preview = document.querySelector(".project-preview");
const projects = document.querySelectorAll(".project");
const viewportPadding = 16;
const cursorGap = 26;
let activeProject = null;
let activeImage = null;
let frame = 0;
let x = 0;
let y = 0;
let targetX = 0;
let targetY = 0;

function positionPreview(event) {
  const width = preview.offsetWidth;
  const height = preview.offsetHeight;
  const fitsOnRight = event.clientX + cursorGap + width <= window.innerWidth - viewportPadding;

  const left = fitsOnRight ? event.clientX + cursorGap : event.clientX - cursorGap - width;
  const top = event.clientY - height * 0.42;

  targetX = Math.max(viewportPadding, Math.min(left, window.innerWidth - width - viewportPadding));
  targetY = Math.max(viewportPadding, Math.min(top, window.innerHeight - height - viewportPadding));
}

function renderPreview() {
  preview.style.setProperty("--preview-x", `${x}px`);
  preview.style.setProperty("--preview-y", `${y}px`);
}

function followPointer() {
  const hasReachedTarget = Math.abs(targetX - x) + Math.abs(targetY - y) < 0.5;

  if (!motion.matches || hasReachedTarget) {
    x = targetX;
    y = targetY;
    renderPreview();
    frame = 0;
    return;
  }

  x += (targetX - x) * 0.24;
  y += (targetY - y) * 0.24;
  renderPreview();
  frame = window.requestAnimationFrame(followPointer);
}

function hidePreview() {
  preview.classList.remove("is-visible");
  activeProject = null;
  if (frame) window.cancelAnimationFrame(frame);
  frame = 0;
}

for (const project of projects) {
  const row = project.querySelector(".project-row");
  const illustration = project.querySelector(".project-image");
  const image = new Image();
  image.className = "preview-image";
  image.alt = "";
  image.decoding = "async";
  preview.append(image);

  row.addEventListener("pointerenter", (event) => {
    if (!desktopPointer.matches || event.pointerType === "touch" || project.open) return;

    if (!image.hasAttribute("src")) image.src = illustration.src;
    activeImage?.classList.remove("is-active");
    activeImage = image;
    activeImage.classList.add("is-active");
    activeProject = project;

    positionPreview(event);
    x = targetX;
    y = targetY;
    renderPreview();
    preview.classList.add("is-visible");
  });

  row.addEventListener("pointermove", (event) => {
    if (activeProject !== project) return;
    positionPreview(event);
    if (!frame) frame = window.requestAnimationFrame(followPointer);
  });

  for (const event of ["pointerleave", "pointercancel", "click"]) {
    row.addEventListener(event, () => {
      if (activeProject === project) hidePreview();
    });
  }
}

desktopPointer.addEventListener("change", hidePreview);
window.addEventListener("scroll", hidePreview, { passive: true });
window.addEventListener("resize", hidePreview);
window.addEventListener("blur", hidePreview);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hidePreview();
});
