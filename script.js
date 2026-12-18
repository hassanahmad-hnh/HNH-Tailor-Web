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

if (floatingBackToTop && footer) {
  const updateFloatingBackToTop = () => {
    const shouldShow = window.scrollY > 320
      && footer.getBoundingClientRect().top >= window.innerHeight
      && window.matchMedia("(max-width: 768px)").matches;

    floatingBackToTop.classList.toggle("is-visible", shouldShow);
    floatingBackToTop.setAttribute("aria-hidden", String(!shouldShow));
    floatingBackToTop.tabIndex = shouldShow ? 0 : -1;
  };

  window.addEventListener("scroll", updateFloatingBackToTop, { passive: true });
  window.addEventListener("resize", updateFloatingBackToTop);
  updateFloatingBackToTop();
}

const sectionLinks = Array.from(document.querySelectorAll(
  '.main-nav a[href="#servis"], .main-nav a[href="#penghantaran"], .main-nav a[href="#hasil"], .main-nav a[href="#tempahan"]'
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
