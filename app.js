const chips = [...document.querySelectorAll(".chip")];
const items = [...document.querySelectorAll("[data-item]")];
const jobs = [...document.querySelectorAll("details.job")];
const status = document.getElementById("status");
const show = document.getElementById("show");
const toggle = document.getElementById("toggle");
const keysOf = (el) => (el.dataset.keys ?? "").split("|");

function select(key) {
  const found = { job: [], project: [] };
  for (const chip of chips) chip.setAttribute("aria-pressed", String(chip.dataset.key === key));
  for (const item of items) {
    let match = false;
    for (const tech of item.querySelectorAll(".tech li")) {
      const hit = key !== null && keysOf(tech).includes(key);
      tech.classList.toggle("hit", hit);
      match ||= hit;
    }
    item.classList.toggle("on", match);
    item.querySelector("h3").dataset.hit = match ? key : "";
    if (match) found[item.dataset.item].push(item.querySelector("h3").textContent);
    item.classList.toggle("off", key !== null && !match);
  }
  const [atWork, inProjects] = status.querySelectorAll("p");
  status.hidden = key === null;
  const fill = (line, title, names) => {
    line.replaceChildren();
    if (!names.length) return;
    const label = document.createElement("strong");
    label.textContent = `${key} ${title}: `;
    line.append(label, names.join(", ").replaceAll(" / ", "\u00a0/ "));
  };
  fill(atWork, "at work", found.job);
  fill(inProjects, "in my projects", found.project);
  const place = found.job.length ? "experience" : "projects";
  show.href = `#${place}`;
  show.textContent = `Show in ${place}`;
}

for (const chip of chips) {
  chip.addEventListener("click", () => {
    select(chip.getAttribute("aria-pressed") === "true" ? null : chip.dataset.key);
    chip.style.scrollMarginBottom = `${status.offsetHeight + 28}px`;
    chip.scrollIntoView({ block: "nearest" });
  });
}
document.getElementById("clear").addEventListener("click", () => {
  const active = chips.find((chip) => chip.getAttribute("aria-pressed") === "true");
  select(null);
  active?.focus({ preventScroll: true });
});

const allOpen = () => jobs.every((job) => job.open);
const label = () => (toggle.textContent = allOpen() ? "Close all" : "Open all");
toggle.addEventListener("click", () => {
  const open = !allOpen();
  for (const job of jobs) job.open = open;
});
for (const job of jobs) job.addEventListener("toggle", label);

let closed = [];
addEventListener("beforeprint", () => {
  closed = jobs.filter((job) => !job.open);
  for (const job of closed) job.open = true;
});
addEventListener("afterprint", () => {
  for (const job of closed) job.open = false;
});
