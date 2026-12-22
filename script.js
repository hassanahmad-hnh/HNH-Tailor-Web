// Gantikan nilai ini dengan nombor WhatsApp dan pautan lokasi perniagaan.
const WHATSAPP_NUMBER = "60177290937";
const GOOGLE_MAPS_LINK = "https://maps.app.goo.gl/Mu7nYFQKbBawCVy57";

const orderForm = document.querySelector("#order-form");
const mapsLinks = document.querySelectorAll(".maps-link");

mapsLinks.forEach((link) => {
  link.href = GOOGLE_MAPS_LINK;
});

document.querySelectorAll(".whatsapp-direct-link").forEach((link) => {
  link.href = `https://wa.me/${WHATSAPP_NUMBER}`;
});

const siteHeader = document.querySelector(".site-header");
const siteFooter = document.querySelector(".site-footer");
const setLayoutHeights = () => {
  if (siteHeader) {
    document.documentElement.style.setProperty(
      "--header-height",
      `${siteHeader.getBoundingClientRect().height}px`
    );
  }
  if (siteFooter) {
    document.documentElement.style.setProperty(
      "--footer-height",
      `${siteFooter.getBoundingClientRect().height}px`
    );
  }
};
const updateLayoutHeights = () => {
  setLayoutHeights();
  window.requestAnimationFrame(setLayoutHeights);
};

if (siteHeader || siteFooter) {
  if ("ResizeObserver" in window) {
    const layoutResizeObserver = new ResizeObserver(setLayoutHeights);
    if (siteHeader) layoutResizeObserver.observe(siteHeader);
    if (siteFooter) layoutResizeObserver.observe(siteFooter);
  }
  window.addEventListener("load", updateLayoutHeights, { once: true });
  window.addEventListener("resize", updateLayoutHeights);
  updateLayoutHeights();
}

document.querySelectorAll("[data-carousel]").forEach((carousel) => {
  const track = carousel.querySelector(".carousel-track");
  if (!track) return;

  const slides = Array.from(track.children);
  const dots = Array.from(carousel.querySelectorAll("[data-carousel-dot]"));
  const previousButton = carousel.querySelector("[data-carousel-prev]");
  const nextButton = carousel.querySelector("[data-carousel-next]");
  let activeIndex = 0;
  let scrollFrame = 0;

  const setActiveSlide = (index) => {
    activeIndex = Math.max(0, Math.min(index, slides.length - 1));
    dots.forEach((dot, dotIndex) => {
      if (dotIndex === activeIndex) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  };

  const goToSlide = (index) => {
    const targetIndex = Math.max(0, Math.min(index, slides.length - 1));
    const trackBounds = track.getBoundingClientRect();
    const slideBounds = slides[targetIndex].getBoundingClientRect();
    const centerOffset = slideBounds.left - trackBounds.left
      - (track.clientWidth - slideBounds.width) / 2;

    track.scrollBy({ left: centerOffset, behavior: "smooth" });
    setActiveSlide(targetIndex);
  };

  const updateActiveSlide = () => {
    scrollFrame = 0;
    const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
    const closestIndex = slides.reduce((closest, slide, index) => {
      const bounds = slide.getBoundingClientRect();
      const distance = Math.abs(bounds.left + bounds.width / 2 - trackCenter);
      return distance < closest.distance ? { index, distance } : closest;
    }, { index: 0, distance: Number.POSITIVE_INFINITY });

    setActiveSlide(closestIndex.index);
  };

  track.addEventListener("scroll", () => {
    if (!scrollFrame) {
      scrollFrame = window.requestAnimationFrame(updateActiveSlide);
    }
  }, { passive: true });

  previousButton?.addEventListener("click", () => goToSlide(activeIndex - 1));
  nextButton?.addEventListener("click", () => goToSlide(activeIndex + 1));
  dots.forEach((dot, index) => dot.addEventListener("click", () => goToSlide(index)));
  window.addEventListener("resize", updateActiveSlide);
  setActiveSlide(0);
});

const floatingBackToTop = document.querySelector(".floating-back-top");
const footer = document.querySelector(".site-footer");
const mainScroller = document.querySelector("main");

if (floatingBackToTop && footer) {
  const updateFloatingBackToTop = () => {
    const shouldShow = mainScroller.scrollTop > 320
      && mainScroller.scrollTop + mainScroller.clientHeight < mainScroller.scrollHeight - 80
      && window.matchMedia("(max-width: 768px)").matches;

    floatingBackToTop.classList.toggle("is-visible", shouldShow);
    floatingBackToTop.setAttribute("aria-hidden", String(!shouldShow));
    floatingBackToTop.tabIndex = shouldShow ? 0 : -1;
  };

  mainScroller.addEventListener("scroll", updateFloatingBackToTop, { passive: true });
  window.addEventListener("resize", updateFloatingBackToTop);
  updateFloatingBackToTop();
}

const sectionLinks = Array.from(document.querySelectorAll(
  '.main-nav a[href="#servis"], .main-nav a[href="#penghantaran"], .main-nav a[href="#hasil"], .main-nav a[href="#studio"], .main-nav a[href="#tempahan"]'
));
const sections = sectionLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter((section) => section !== null);

const updateActiveSection = () => {
  const headerHeight = siteHeader.getBoundingClientRect().height;
  const activationLine = headerHeight + Math.min(72, Math.max(0, (window.innerHeight - headerHeight) * 0.15));
  const activeSection = sections.find((section) => {
    const bounds = section.getBoundingClientRect();
    return bounds.top <= activationLine && bounds.bottom > activationLine;
  });

  sectionLinks.forEach((link) => {
    const isActive = activeSection !== undefined && link.getAttribute("href") === `#${activeSection.id}`;
    link.classList.toggle("is-active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

mainScroller.addEventListener("scroll", updateActiveSection, { passive: true });
window.addEventListener("scroll", updateActiveSection, { passive: true });
window.addEventListener("resize", updateActiveSection);
sectionLinks.forEach((link) => link.addEventListener("click", updateActiveSection));
updateActiveSection();

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!orderForm.reportValidity()) {
    return;
  }

  const formData = new FormData(orderForm);
  const nama = formData.get("nama").toString().trim();
  const jenis = formData.get("jenis").toString();
  const kaedah = formData.get("kaedah").toString();
  const catatan = formData.get("catatan").toString().trim();

  const mesej = [
    "Assalamualaikum HNH Tailor, saya ingin bertanya tentang tempahan jahitan.",
    "",
    `• Nama: ${nama}`,
    `• Jenis jahitan: ${jenis}`,
    `• Kaedah: ${kaedah}`,
    catatan ? `• Anggaran tarikh pakai / catatan / ukuran ringkas: ${catatan}` : null,
    "",
    "Boleh kongsikan maklumat lanjut? Terima kasih."
  ].filter((baris) => baris !== null).join("\n");

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mesej)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

const studioStyle = document.querySelector("#studio-style");
const studioSize = document.querySelector("#studio-size");
const studioWidth = document.querySelector("#studio-width");
const studioFinish = document.querySelector("#studio-finish");
const studioMeters = document.querySelector("#studio-meters");
const studioPrice = document.querySelector("#studio-price");
const studioBook = document.querySelector("#studio-book");

const studioGarments = {
  moden: { name: "Baju Kurung Moden", fabric45: 4.5, fabric60: 3.5, price: "RM80–RM180+" },
  kebaya: { name: "Kebaya Kota Bharu", fabric45: 4.5, fabric60: 3.5, price: "RM80–RM180+" },
  pahang: { name: "Baju Kurung Pahang / Kedah", fabric45: 5, fabric60: 4, price: "RM80–RM180+" },
  alteration: { name: "Alteration / Potong Labuh", fabric45: 1.5, fabric60: 1, price: "RM10–RM60+" }
};
const sizeFabricAllowance = { "xs-s": 0, "m-l": 0.5, "xl-2xl": 1, "3xl": 1.5 };
const finishFabricAllowance = { none: 0, lace: 0.5, lining: 1, both: 1.5 };

const getStudioEstimate = () => {
  const garment = studioGarments[studioStyle.value];
  const baseLength = studioWidth.value === "45" ? garment.fabric45 : garment.fabric60;
  const length = Math.max(0.5, baseLength
    + sizeFabricAllowance[studioSize.value]
    + finishFabricAllowance[studioFinish.value]);
  return { garment, length };
};

const updateStudioEstimate = () => {
  const { garment, length } = getStudioEstimate();
  studioMeters.textContent = `${length.toFixed(1)} meter`;
  studioPrice.textContent = garment.price;
};

[studioStyle, studioSize, studioWidth, studioFinish].forEach((input) => {
  input.addEventListener("change", updateStudioEstimate);
});
updateStudioEstimate();

studioBook.addEventListener("click", () => {
  const { garment, length } = getStudioEstimate();
  const sizeLabel = studioSize.options[studioSize.selectedIndex].textContent;
  const widthLabel = studioWidth.options[studioWidth.selectedIndex].textContent;
  const finishLabel = studioFinish.options[studioFinish.selectedIndex].textContent;
  const detail = [
    "Kiraan Studio & Kalkulator Kain:",
    `• Gaya: ${garment.name}`,
    `• Saiz: ${sizeLabel}`,
    `• Lebar kain: ${widthLabel}`,
    `• Lace / lining: ${finishLabel}`,
    `• Anggaran kain: ${length.toFixed(1)} meter`,
    `• Anggaran upah bermula: ${garment.price}`
  ].join("\n");
  document.querySelector("#jenis").value = studioStyle.value === "alteration"
    ? "Alteration / Ubah Suai"
    : garment.name;
  document.querySelector("#catatan").value = detail;
  document.querySelector("#tempahan").scrollIntoView({ behavior: "smooth", block: "start" });
  document.querySelector("#nama").focus({ preventScroll: true });
});

const atelierDialog = document.querySelector("#atelier-dialog");
const atelierOpenButton = document.querySelector("#atelier-open");
const atelierPinForm = document.querySelector("#atelier-pin-form");
const atelierPinInput = document.querySelector("#atelier-pin");
const atelierPinMessage = document.querySelector("#atelier-pin-message");
const atelierWorkspace = document.querySelector("#atelier-workspace");
const atelierMessage = document.querySelector("#atelier-message");
const measurementForm = document.querySelector("#measurement-form");
const measurementList = document.querySelector("#measurement-list");
const measurementSearch = document.querySelector("#measurement-search");
const orderTrackerForm = document.querySelector("#order-tracker-form");
const orderList = document.querySelector("#order-list");
const atelierPinChangeForm = document.querySelector("#atelier-pin-change-form");
const atelierDataKey = "hnhAtelierData";
const atelierPinKey = "hnhAtelierPin";
const orderStatuses = ["Baru", "Potong Kain", "Tengah Jahit", "Siap"];
const measurementFields = [
  ["bahu", "Bahu"],
  ["dada", "Dada"],
  ["pinggang", "Pinggang"],
  ["punggung", "Punggung"],
  ["labuhTangan", "Labuh Tangan"],
  ["labuhBaju", "Labuh Baju"],
  ["labuhKain", "Labuh Kain"]
];
let atelierData = { customers: [], orders: [] };

const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[character]);

const createRecordId = () => {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

const showAtelierMessage = (message, isError = false) => {
  atelierMessage.textContent = message;
  atelierMessage.style.color = isError ? "#9b3d2c" : "";
};

const saveAtelierData = (message = "Perubahan disimpan pada peranti ini.") => {
  try {
    localStorage.setItem(atelierDataKey, JSON.stringify(atelierData));
    showAtelierMessage(message);
    return true;
  } catch (error) {
    showAtelierMessage(`Tidak dapat menyimpan data pada peranti ini: ${error.message}`, true);
    return false;
  }
};

const readAtelierData = () => {
  try {
    const storedData = localStorage.getItem(atelierDataKey);
    if (!storedData) return;
    const parsedData = JSON.parse(storedData);
    atelierData = validateBackup({ ...parsedData, version: 1 });
  } catch (error) {
    showAtelierMessage(`Data simpanan tidak dapat dibaca: ${error.message}`, true);
  }
};

const getPhoneDigits = (phone) => {
  let digits = String(phone).replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `60${digits.slice(1)}`;
  return digits;
};

const getDueDateLabel = (dateValue) => {
  if (!dateValue) return "Tarikh belum ditetapkan";
  const dueDate = new Date(`${dateValue}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((dueDate - today) / 86400000);
  const dateLabel = new Intl.DateTimeFormat("ms-MY", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(dueDate);
  if (days < 0) return `${dateLabel} · Lewat ${Math.abs(days)} hari`;
  if (days === 0) return `${dateLabel} · Hari ini`;
  return `${dateLabel} · ${days} hari lagi`;
};

const renderMeasurements = () => {
  const query = measurementSearch.value.trim().toLocaleLowerCase("ms");
  const customers = atelierData.customers.filter((customer) => (
    `${customer.name} ${customer.phone}`.toLocaleLowerCase("ms").includes(query)
  ));
  if (!customers.length) {
    measurementList.innerHTML = '<div class="atelier-empty">Tiada rekod ukuran ditemui.</div>';
    return;
  }
  measurementList.innerHTML = customers.map((customer) => {
    const measurements = measurementFields
      .filter(([key]) => customer[key])
      .map(([key, label]) => {
        return `<span><strong>${label}:</strong> ${escapeHTML(customer[key])}"</span>`;
      }).join("");
    return `<article class="atelier-record">
      <div class="atelier-record-header">
        <div><h4>${escapeHTML(customer.name)}</h4><p>${escapeHTML(customer.phone)}</p></div>
        <button type="button" data-delete-customer="${escapeHTML(customer.id)}" aria-label="Padam rekod ${escapeHTML(customer.name)}">Padam</button>
      </div>
      <div class="atelier-record-measurements">${measurements || "<span>Ukuran belum diisi.</span>"}</div>
      ${customer.nota ? `<p><strong>Nota:</strong> ${escapeHTML(customer.nota)}</p>` : ""}
    </article>`;
  }).join("");
};

const renderOrders = () => {
  if (!atelierData.orders.length) {
    orderList.innerHTML = '<div class="atelier-empty">Belum ada tempahan direkodkan.</div>';
    return;
  }
  orderList.innerHTML = atelierData.orders.map((order) => {
    const balance = Number(order.price) - Number(order.deposit);
    const balanceLabel = balance < 0
      ? `Lebihan deposit ${formatRinggit(Math.abs(balance))}`
      : `Baki ${formatRinggit(balance)}`;
    const statusOptions = orderStatuses.map((status) => (
      `<option${status === order.status ? " selected" : ""}>${status}</option>`
    )).join("");
    return `<article class="atelier-record">
      <div class="atelier-record-header">
        <div><h4>${escapeHTML(order.name)} · ${escapeHTML(order.item)}</h4><p>${escapeHTML(order.phone)}</p></div>
        <button type="button" data-delete-order="${escapeHTML(order.id)}" aria-label="Padam tempahan ${escapeHTML(order.item)}">Padam</button>
      </div>
      <p><strong>Siap:</strong> ${escapeHTML(getDueDateLabel(order.dueDate))}</p>
      <p><strong>Harga:</strong> ${formatRinggit(order.price)} · <strong>Deposit:</strong> ${formatRinggit(order.deposit)} · <strong>${balanceLabel}</strong></p>
      <div class="atelier-record-actions">
        <label>Status
          <select data-order-status="${escapeHTML(order.id)}" aria-label="Status tempahan ${escapeHTML(order.item)}">${statusOptions}</select>
        </label>
        <a class="atelier-record-actions atelier-whatsapp" href="${createOrderWhatsAppUrl(order)}" target="_blank" rel="noopener noreferrer">Hantar Update / Resit WhatsApp</a>
      </div>
    </article>`;
  }).join("");
};

const formatRinggit = (amount) => `RM${Number(amount).toFixed(2)}`;

const createOrderWhatsAppUrl = (order) => {
  const phone = getPhoneDigits(order.phone);
  const balance = Number(order.price) - Number(order.deposit);
  const balanceLine = balance < 0
    ? `Lebihan deposit: ${formatRinggit(Math.abs(balance))}`
    : `Baki perlu dibayar: ${formatRinggit(balance)}`;
  const message = [
    `Assalamualaikum ${order.name},`,
    "",
    `Kemaskini tempahan HNH Tailor: ${order.item}`,
    `Status: ${order.status}`,
    `Tarikh siap dijangka: ${order.dueDate ? getDueDateLabel(order.dueDate) : "Akan dimaklumkan"}`,
    "",
    `Harga jahitan: ${formatRinggit(order.price)}`,
    `Deposit diterima: ${formatRinggit(order.deposit)}`,
    balanceLine,
    "",
    "Terima kasih kerana memilih HNH Tailor."
  ].join("\n");
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
};

const setWorkspaceTab = (name) => {
  document.querySelectorAll("[data-workspace-tab]").forEach((tab) => {
    const active = tab.dataset.workspaceTab === name;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  document.querySelectorAll("[data-workspace-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.workspacePanel !== name;
  });
};

const validateBackup = (backup) => {
  const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  if (!isObject(backup) || backup.version !== 1
      || !Array.isArray(backup.customers) || !Array.isArray(backup.orders)) {
    throw new Error("Fail sandaran tidak mempunyai format yang disokong.");
  }
  const customers = backup.customers.map((customer) => {
    if (!isObject(customer) || typeof customer.id !== "string"
        || typeof customer.name !== "string" || typeof customer.phone !== "string"
        || typeof customer.nota !== "string"
        || measurementFields.some(([key]) => typeof customer[key] !== "string")) {
      throw new Error("Rekod pelanggan dalam fail sandaran tidak sah.");
    }
    return customer;
  });
  const orders = backup.orders.map((order) => {
    const hasValidDueDate = typeof order?.dueDate === "string"
      && (order.dueDate === "" || (
        /^\d{4}-\d{2}-\d{2}$/.test(order.dueDate)
        && !Number.isNaN(Date.parse(`${order.dueDate}T00:00:00Z`))
        && new Date(`${order.dueDate}T00:00:00Z`).toISOString().slice(0, 10) === order.dueDate
      ));
    if (!isObject(order) || typeof order.id !== "string"
        || typeof order.name !== "string" || typeof order.phone !== "string"
        || typeof order.item !== "string" || !hasValidDueDate
        || !orderStatuses.includes(order.status)
        || !Number.isFinite(Number(order.price)) || Number(order.price) < 0
        || !Number.isFinite(Number(order.deposit)) || Number(order.deposit) < 0) {
      throw new Error("Rekod tempahan dalam fail sandaran tidak sah.");
    }
    return { ...order, price: Number(order.price), deposit: Number(order.deposit) };
  });
  return { customers, orders };
};

readAtelierData();
renderMeasurements();
renderOrders();

atelierOpenButton.addEventListener("click", () => {
  atelierPinForm.hidden = false;
  atelierWorkspace.hidden = true;
  atelierPinInput.value = "";
  atelierPinMessage.textContent = "";
  atelierDialog.showModal();
  window.setTimeout(() => atelierPinInput.focus(), 0);
});

document.querySelectorAll("[data-atelier-close]").forEach((button) => {
  button.addEventListener("click", () => atelierDialog.close());
});

atelierDialog.addEventListener("click", (event) => {
  if (event.target === atelierDialog) atelierDialog.close();
});

atelierPinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!atelierPinForm.reportValidity()) return;
  let savedPin;
  try {
    savedPin = localStorage.getItem(atelierPinKey) || "2026";
  } catch (error) {
    atelierPinMessage.textContent = `Tidak dapat membaca PIN pada peranti ini: ${error.message}`;
    return;
  }
  if (atelierPinInput.value !== savedPin) {
    atelierPinMessage.textContent = "PIN tidak tepat. Sila cuba lagi.";
    atelierPinInput.value = "";
    atelierPinInput.focus();
    return;
  }
  atelierPinMessage.textContent = "";
  atelierPinForm.hidden = true;
  atelierWorkspace.hidden = false;
  renderMeasurements();
  renderOrders();
});

document.querySelectorAll("[data-workspace-tab]").forEach((tab) => {
  tab.addEventListener("click", () => setWorkspaceTab(tab.dataset.workspaceTab));
});

measurementForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!measurementForm.reportValidity()) return;
  const formData = new FormData(measurementForm);
  const customer = {
    id: createRecordId(),
    name: formData.get("name").toString().trim(),
    phone: formData.get("phone").toString().trim(),
    nota: formData.get("nota").toString().trim()
  };
  measurementFields.forEach(([key]) => {
    customer[key] = formData.get(key).toString().trim();
  });
  atelierData.customers.unshift(customer);
  saveAtelierData("Ukuran pelanggan disimpan.");
  measurementForm.reset();
  renderMeasurements();
});

measurementSearch.addEventListener("input", renderMeasurements);
measurementList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete-customer]");
  if (!button) return;
  if (!window.confirm("Padam rekod ukuran pelanggan ini?")) return;
  atelierData.customers = atelierData.customers.filter((customer) => customer.id !== button.dataset.deleteCustomer);
  saveAtelierData("Rekod ukuran dipadam.");
  renderMeasurements();
});

orderTrackerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!orderTrackerForm.reportValidity()) return;
  const formData = new FormData(orderTrackerForm);
  const phone = formData.get("phone").toString().trim();
  if (getPhoneDigits(phone).length < 8) {
    showAtelierMessage("Masukkan nombor telefon yang sah untuk pautan WhatsApp.", true);
    orderTrackerForm.elements.phone.focus();
    return;
  }
  atelierData.orders.unshift({
    id: createRecordId(),
    name: formData.get("name").toString().trim(),
    phone,
    item: formData.get("item").toString().trim(),
    dueDate: formData.get("dueDate").toString(),
    status: formData.get("status").toString(),
    price: Number(formData.get("price")),
    deposit: Number(formData.get("deposit"))
  });
  saveAtelierData("Tempahan disimpan.");
  orderTrackerForm.reset();
  renderOrders();
});

orderList.addEventListener("change", (event) => {
  const select = event.target.closest("[data-order-status]");
  if (!select) return;
  const order = atelierData.orders.find((item) => item.id === select.dataset.orderStatus);
  if (!order) return;
  order.status = select.value;
  saveAtelierData("Status tempahan dikemaskini.");
  renderOrders();
});

orderList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete-order]");
  if (!button) return;
  if (!window.confirm("Padam tempahan ini?")) return;
  atelierData.orders = atelierData.orders.filter((order) => order.id !== button.dataset.deleteOrder);
  saveAtelierData("Tempahan dipadam.");
  renderOrders();
});

atelierPinChangeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!atelierPinChangeForm.reportValidity()) return;
  const newPin = new FormData(atelierPinChangeForm).get("pin").toString();
  try {
    localStorage.setItem(atelierPinKey, newPin);
    showAtelierMessage("PIN berjaya ditukar.");
    atelierPinChangeForm.reset();
  } catch (error) {
    showAtelierMessage(`Tidak dapat menyimpan PIN: ${error.message}`, true);
  }
});

document.querySelector("#atelier-export").addEventListener("click", () => {
  const backup = new Blob([JSON.stringify({ version: 1, ...atelierData }, null, 2)], {
    type: "application/json"
  });
  const downloadUrl = URL.createObjectURL(backup);
  const downloadLink = document.createElement("a");
  downloadLink.href = downloadUrl;
  downloadLink.download = `hnh-atelier-backup-${new Date().toISOString().slice(0, 10)}.json`;
  downloadLink.click();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  showAtelierMessage("Fail sandaran JSON telah dieksport.");
});

document.querySelector("#atelier-import").addEventListener("change", async (event) => {
  const input = event.target;
  const file = input.files[0];
  if (!file) return;
  try {
    const parsedBackup = JSON.parse(await file.text());
    const backup = validateBackup(parsedBackup);
    const customersById = new Map(atelierData.customers.map((customer) => [customer.id, customer]));
    const ordersById = new Map(atelierData.orders.map((order) => [order.id, order]));
    backup.customers.forEach((customer) => customersById.set(customer.id, customer));
    backup.orders.forEach((order) => ordersById.set(order.id, order));
    atelierData = {
      customers: Array.from(customersById.values()),
      orders: Array.from(ordersById.values())
    };
    saveAtelierData("Sandaran berjaya diimport dan digabungkan dengan rekod sedia ada.");
    renderMeasurements();
    renderOrders();
  } catch (error) {
    showAtelierMessage(`Import gagal: ${error.message}`, true);
  } finally {
    input.value = "";
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch((error) => console.error("HNH Tailor service worker registration failed:", error));
  }, { once: true });
}
