const menuToggle = document.querySelector("#menu-toggle");
const sidebar = document.querySelector("#sidebar");

menuToggle.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

document.querySelectorAll(".side-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector(".side-nav .active")?.classList.remove("active");
    link.classList.add("active");
    if (link.hash === "#watchlist") {
      document.querySelector('[data-filter="saved"]').click();
    }
    sidebar.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

const rangeMetrics = {
  "7D": { signals: "312", topics: "12", priority: "4", sources: "248" },
  "30D": { signals: "1,284", topics: "36", priority: "12", sources: "248" },
  "90D": { signals: "3,760", topics: "84", priority: "29", sources: "248" },
};

document.querySelectorAll(".range-control button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".range-control .selected")?.classList.remove("selected");
    button.classList.add("selected");
    Object.entries(rangeMetrics[button.dataset.range]).forEach(([name, value]) => {
      document.querySelector(`[data-metric="${name}"]`).textContent = value;
    });
  });
});

const searchInput = document.querySelector("#search");
const signalRows = [...document.querySelectorAll(".signal-row")];
const emptyState = document.querySelector("#empty-state");
let activeFilter = "all";
const savedSignals = new Set(JSON.parse(localStorage.getItem("ahok-saved-signals") || "[]"));
const savedCountLabels = document.querySelectorAll(".saved-count");

function filterSignals() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;
  signalRows.forEach((row, index) => {
    const matchesQuery = !query || `${row.dataset.search} ${row.textContent}`.toLowerCase().includes(query);
    const matchesFilter = activeFilter === "all" || (activeFilter === "priority" && row.dataset.priority === "true") || (activeFilter === "saved" && savedSignals.has(index));
    row.hidden = !(matchesQuery && matchesFilter);
    if (!row.hidden) visibleCount += 1;
  });
  emptyState.hidden = visibleCount > 0;
  savedCountLabels.forEach((label) => { label.textContent = String(savedSignals.size); });
}

searchInput.addEventListener("input", filterSignals);
document.querySelectorAll(".filter-chip").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter-chip.active")?.classList.remove("active");
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    filterSignals();
  });
});

document.querySelectorAll(".save-button").forEach((button, index) => {
  button.setAttribute("aria-pressed", String(savedSignals.has(index)));
  button.setAttribute("aria-label", savedSignals.has(index) ? "Remove saved signal" : "Save signal");
  button.addEventListener("click", () => {
    const isSaved = button.getAttribute("aria-pressed") === "true";
    if (isSaved) savedSignals.delete(index);
    else savedSignals.add(index);
    localStorage.setItem("ahok-saved-signals", JSON.stringify([...savedSignals]));
    button.setAttribute("aria-pressed", String(!isSaved));
    button.setAttribute("aria-label", isSaved ? "Save signal" : "Remove saved signal");
    button.textContent = isSaved ? "☆" : "★";
    filterSignals();
  });
  if (savedSignals.has(index)) button.textContent = "★";
});

filterSignals();

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape") {
    sidebar.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }
});
