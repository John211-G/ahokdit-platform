const storage = {
  get(key, fallback) {
    const value = localStorage.getItem(`ahok-${key}`);
    return value === null ? fallback : JSON.parse(value);
  },
  set(key, value) {
    localStorage.setItem(`ahok-${key}`, JSON.stringify(value));
  },
};

const starterServices = [
  { id: "ai-automation", name: "AI & Automation", description: "Intelligent workflows that free your team to focus on higher-value work.", active: true },
  { id: "ai-solutions", name: "AI Solutions", description: "Practical, responsible AI for clearer decisions and better experiences.", active: true },
  { id: "crm", name: "CRM & Customer Intelligence", description: "Connected customer relationships from first touch to lasting loyalty.", active: true },
  { id: "chatbots", name: "Chatbots & AI Assistants", description: "Helpful conversational experiences for service and support.", active: true },
  { id: "digital-marketing", name: "Digital Marketing", description: "Strategy and campaigns designed to build lasting digital growth.", active: true },
  { id: "web-development", name: "Websites & Digital Products", description: "Accessible, high-performing digital products built to evolve.", active: true },
];

const starterCustomers = [
  { id: "customer-1", name: "Amina Hassan", company: "Northstar Collective", email: "amina@example.test", service: "AI & Automation", status: "Active", since: "Jan 2026" },
  { id: "customer-2", name: "Daniel Okello", company: "Fieldstone Group", email: "daniel@example.test", service: "CRM & Customer Intelligence", status: "In progress", since: "Mar 2026" },
  { id: "customer-3", name: "Lina Park", company: "Meridian Works", email: "lina@example.test", service: "Digital Marketing", status: "Active", since: "May 2026" },
  { id: "customer-4", name: "Samuel Njoroge", company: "Brightpath Studio", email: "samuel@example.test", service: "Websites & Digital Products", status: "Review", since: "Jun 2026" },
];

const menuToggle = document.querySelector("#menu-toggle");
const sidebar = document.querySelector("#sidebar");
const marketingSite = document.querySelector("#marketing-site");
const dashboardApp = document.querySelector("#dashboard-app");
const authDialog = document.querySelector("#auth-dialog");
const recordDialog = document.querySelector("#record-dialog");
const signalRows = [...document.querySelectorAll(".signal-row")];
const searchInput = document.querySelector("#search");
const emptyState = document.querySelector("#empty-state");
const leadForm = document.querySelector("#lead-form");
const recordForm = document.querySelector("#record-form");

document.querySelector("#current-year").textContent = String(new Date().getFullYear());
document.querySelector("#brief-date").textContent = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
}).format(new Date()).toUpperCase();

function openWorkspace() {
  marketingSite.hidden = true;
  dashboardApp.hidden = false;
  history.replaceState(null, "", "#dashboard");
  window.scrollTo(0, 0);
}

function openHome() {
  dashboardApp.hidden = true;
  marketingSite.hidden = false;
  sidebar.classList.remove("open");
  history.replaceState(null, "", "#home");
  window.scrollTo(0, 0);
}

document.querySelectorAll("[data-open-workspace]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    openWorkspace();
  });
});
document.querySelectorAll("[data-open-home]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openHome();
  });
});
document.querySelectorAll("[data-add-record]").forEach((button) => {
  button.addEventListener("click", () => openRecordDialog(button.dataset.addRecord));
});

document.querySelector("#site-menu-toggle").addEventListener("click", (event) => {
  const nav = document.querySelector("#marketing-nav");
  const isOpen = nav.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(isOpen));
  event.currentTarget.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});
document.querySelectorAll("#marketing-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector("#marketing-nav").classList.remove("open");
    const menuToggle = document.querySelector("#site-menu-toggle");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  });
});

menuToggle.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
document.querySelectorAll(".side-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelector(".side-nav .active")?.classList.remove("active");
    link.classList.add("active");
    if (link.hash === "#watchlist") document.querySelector('[data-filter="saved"]').click();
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

let activeSignalFilter = "all";
const savedSignals = new Set(storage.get("saved-signals", []));
const savedCountLabels = document.querySelectorAll(".saved-count");

function filterSignals() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;
  signalRows.forEach((row, index) => {
    const matchesQuery = !query || `${row.dataset.search} ${row.textContent}`.toLowerCase().includes(query);
    const matchesFilter = activeSignalFilter === "all" ||
      (activeSignalFilter === "priority" && row.dataset.priority === "true") ||
      (activeSignalFilter === "saved" && savedSignals.has(index));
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
    activeSignalFilter = button.dataset.filter;
    filterSignals();
  });
});
document.querySelector("[data-show-all-signals]").addEventListener("click", () => {
  document.querySelector('[data-filter="all"]').click();
});
document.querySelectorAll(".save-button").forEach((button, index) => {
  button.setAttribute("aria-pressed", String(savedSignals.has(index)));
  button.setAttribute("aria-label", savedSignals.has(index) ? "Remove saved signal" : "Save signal");
  if (savedSignals.has(index)) button.textContent = "★";
  button.addEventListener("click", () => {
    const wasSaved = savedSignals.has(index);
    if (wasSaved) savedSignals.delete(index);
    else savedSignals.add(index);
    storage.set("saved-signals", [...savedSignals]);
    button.setAttribute("aria-pressed", String(!wasSaved));
    button.setAttribute("aria-label", wasSaved ? "Save signal" : "Remove saved signal");
    button.textContent = wasSaved ? "☆" : "★";
    filterSignals();
  });
});
filterSignals();

const services = storage.get("services", starterServices);
const customers = storage.get("customers", starterCustomers);
const leads = storage.get("leads", []);
const leadCountLabels = document.querySelectorAll(".lead-count");

function updateCounts() {
  leadCountLabels.forEach((label) => { label.textContent = String(leads.length); });
  savedCountLabels.forEach((label) => { label.textContent = String(savedSignals.size); });
}

function renderServices() {
  const list = document.querySelector("#service-list");
  list.replaceChildren();
  services.forEach((service, index) => {
    const card = document.createElement("article");
    card.className = "managed-service";
    const head = document.createElement("div");
    head.className = "managed-service-top";
    const icon = document.createElement("span");
    icon.className = "managed-service-icon";
    icon.textContent = ["✳", "◈", "▦", "◌", "↗", "⌘"][index % 6];
    const status = document.createElement("span");
    status.className = `service-status${service.active ? "" : " inactive"}`;
    status.textContent = service.active ? "ACTIVE" : "PAUSED";
    head.append(icon, status);
    const title = document.createElement("h3");
    title.textContent = service.name;
    const description = document.createElement("p");
    description.textContent = service.description;
    const actions = document.createElement("div");
    actions.className = "managed-service-actions";
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.dataset.serviceAction = "toggle";
    toggle.dataset.serviceId = service.id;
    toggle.textContent = service.active ? "Pause service" : "Activate service";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.dataset.serviceAction = "remove";
    remove.dataset.serviceId = service.id;
    remove.textContent = "Remove";
    actions.append(toggle, remove);
    card.append(head, title, description, actions);
    list.append(card);
  });
}

function renderCustomers(query = "") {
  const rows = document.querySelector("#customer-rows");
  rows.replaceChildren();
  const normalizedQuery = query.trim().toLowerCase();
  const matches = customers.filter((customer) =>
    `${customer.name} ${customer.company} ${customer.email} ${customer.service}`.toLowerCase().includes(normalizedQuery));
  matches.forEach((customer) => {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    const person = document.createElement("div");
    person.className = "customer-person";
    const avatar = document.createElement("span");
    avatar.className = "customer-avatar";
    avatar.textContent = customer.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
    const details = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = customer.name;
    const email = document.createElement("small");
    email.textContent = customer.email;
    details.append(name, email);
    person.append(avatar, details);
    nameCell.append(person);
    const serviceCell = document.createElement("td");
    serviceCell.textContent = customer.service;
    const statusCell = document.createElement("td");
    const stage = document.createElement("span");
    stage.className = "customer-stage";
    stage.textContent = customer.status;
    statusCell.append(stage);
    const dateCell = document.createElement("td");
    dateCell.textContent = customer.since;
    row.append(nameCell, serviceCell, statusCell, dateCell);
    rows.append(row);
  });
  document.querySelector("#customer-empty").hidden = matches.length > 0;
}

function renderLeads() {
  const list = document.querySelector("#lead-list");
  list.replaceChildren();
  leads.slice().reverse().forEach((lead) => {
    const record = document.createElement("article");
    record.className = "lead-record";
    const identity = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = lead.name;
    const contact = document.createElement("small");
    contact.textContent = `${lead.company || "Independent"} · ${lead.email}`;
    identity.append(name, contact);
    const service = document.createElement("div");
    const serviceName = document.createElement("strong");
    serviceName.textContent = lead.service || "General enquiry";
    const serviceLabel = document.createElement("small");
    serviceLabel.textContent = "INTERESTED IN";
    service.append(serviceName, serviceLabel);
    const message = document.createElement("p");
    message.textContent = lead.message;
    const time = document.createElement("time");
    time.dateTime = lead.createdAt;
    time.textContent = new Date(lead.createdAt).toLocaleDateString();
    record.append(identity, service, message, time);
    list.append(record);
  });
  document.querySelector("#lead-empty").hidden = leads.length > 0;
  updateCounts();
}

document.querySelector("#service-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-service-action]");
  if (!button) return;
  const index = services.findIndex((service) => service.id === button.dataset.serviceId);
  if (index < 0) return;
  if (button.dataset.serviceAction === "remove") services.splice(index, 1);
  else services[index].active = !services[index].active;
  storage.set("services", services);
  renderServices();
});

document.querySelector("#customer-search").addEventListener("input", (event) => renderCustomers(event.target.value));
document.querySelector("#customer-search").addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.currentTarget.value = "";
    renderCustomers();
  }
});

function openRecordDialog(type) {
  const isService = type === "service";
  document.querySelector("#record-title").textContent = isService ? "Add a service" : "Add a customer";
  document.querySelector("#record-description").textContent = isService
    ? "Add a solution to your service portfolio."
    : "Add a customer record to your preview workspace.";
  recordForm.dataset.recordType = type;
  recordForm.innerHTML = isService
    ? '<label>Service name<input name="name" maxlength="70" required placeholder="e.g. AI workflow design"></label><label>Short description<input name="description" maxlength="150" required placeholder="What outcome does this service deliver?"></label><button class="button button-dark" type="submit">Save service <span>↗</span></button>'
    : '<label>Customer name<input name="name" maxlength="70" required placeholder="Full name"></label><label>Company<input name="company" maxlength="90" required placeholder="Company name"></label><label>Email address<input name="email" type="email" maxlength="120" required placeholder="name@company.com"></label><label>Service<select name="service" required></select></label><button class="button button-dark" type="submit">Save customer <span>↗</span></button>';
  if (!isService) {
    const select = recordForm.elements.service;
    select.add(new Option("Choose a service", ""));
    services.forEach((service) => select.add(new Option(service.name, service.name)));
  }
  recordDialog.showModal();
  recordForm.querySelector("input").focus();
}

recordForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(recordForm));
  const id = `${recordForm.dataset.recordType}-${Date.now()}`;
  if (recordForm.dataset.recordType === "service") {
    services.push({ id, name: values.name.trim(), description: values.description.trim(), active: true });
    storage.set("services", services);
    renderServices();
  } else {
    customers.push({ id, name: values.name.trim(), company: values.company.trim(), email: values.email.trim(), service: values.service, status: "New", since: new Date().toLocaleDateString(undefined, { month: "short", year: "numeric" }) });
    storage.set("customers", customers);
    renderCustomers(document.querySelector("#customer-search").value);
  }
  recordDialog.close();
});

document.querySelectorAll(".offering-card a").forEach((link) => {
  link.addEventListener("click", () => {
    const select = document.querySelector("#lead-service");
    select.value = link.dataset.service;
  });
});

leadForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(leadForm));
  leads.push({
    id: `lead-${Date.now()}`,
    name: values.name.trim(),
    email: values.email.trim(),
    company: values.company.trim(),
    service: values.service,
    message: values.message.trim(),
    createdAt: new Date().toISOString(),
  });
  storage.set("leads", leads);
  document.querySelector("#lead-feedback").textContent = "Thank you — your enquiry is saved in this browser preview.";
  leadForm.reset();
  renderLeads();
});

const authTabs = [...document.querySelectorAll("[data-auth-tab]")];
function setAuthMode(mode) {
  authTabs.forEach((tab) => tab.setAttribute("aria-selected", String(tab.dataset.authTab === mode)));
  document.querySelector("#login-form").hidden = mode !== "login";
  document.querySelector("#register-form").hidden = mode !== "register";
  document.querySelector("#auth-title").textContent = mode === "login" ? "Welcome back" : "Create your account";
  document.querySelector(".auth-intro").textContent = mode === "login" ? "Access your AHOK business workspace." : "Set up a profile for this local preview.";
  document.querySelector("#auth-feedback").textContent = "";
}
authTabs.forEach((tab) => tab.addEventListener("click", () => setAuthMode(tab.dataset.authTab)));
document.querySelectorAll("[data-open-auth]").forEach((button) => {
  button.addEventListener("click", () => {
    setAuthMode(button.dataset.openAuth);
    authDialog.showModal();
    authDialog.querySelector("form:not([hidden]) input").focus();
  });
});
document.querySelector("#login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(event.currentTarget));
  sessionStorage.setItem("ahok-preview-session", JSON.stringify({ email: values.email, name: values.email.split("@")[0] }));
  authDialog.close();
  openWorkspace();
  updateProfile();
});
document.querySelector("#register-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(event.currentTarget));
  sessionStorage.setItem("ahok-preview-session", JSON.stringify({ email: values.email, name: values.name.trim() }));
  authDialog.close();
  openWorkspace();
  updateProfile();
});

function updateProfile() {
  const session = JSON.parse(sessionStorage.getItem("ahok-preview-session") || "null");
  document.querySelector("#profile-name").textContent = session?.name || "Analyst workspace";
  document.querySelector("#profile-detail").textContent = session?.email || "Preview account";
  document.querySelector("#account-button").textContent = session?.name?.[0]?.toUpperCase() || "A";
}
document.querySelector("#account-button").addEventListener("click", () => {
  setAuthMode("login");
  authDialog.showModal();
});
document.querySelector("#sign-out").addEventListener("click", () => {
  sessionStorage.removeItem("ahok-preview-session");
  updateProfile();
  openHome();
});

document.querySelectorAll(".dialog-close").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});
[authDialog, recordDialog].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});
document.querySelector(".notification-button").addEventListener("click", () => {
  document.querySelector(".notification-dot").hidden = true;
  document.querySelector(".notification-button").setAttribute("aria-label", "You're all caught up");
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (!dashboardApp.hidden) searchInput.focus();
  }
  if (event.key === "Escape") {
    sidebar.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    document.querySelector("#marketing-nav").classList.remove("open");
    document.querySelector("#site-menu-toggle").setAttribute("aria-expanded", "false");
  }
});

renderServices();
renderCustomers();
renderLeads();
updateCounts();
updateProfile();
