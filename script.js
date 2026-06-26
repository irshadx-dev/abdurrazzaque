const header = document.querySelector(".site-header");
const root = document.documentElement;
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
const tabs = document.querySelectorAll(".tab");
const cards = document.querySelectorAll(".portfolio-card");
const accordionButtons = document.querySelectorAll(".accordion-item");
const reveals = document.querySelectorAll(".reveal");
const sections = document.querySelectorAll(".section");
const heroBg = document.querySelector(".hero-bg");
const heroTitle = document.querySelector("h1");
const tiltCards = document.querySelectorAll(".portfolio-card, .service-card, .process-card");
const counters = document.querySelectorAll("[data-count]");
let countersStarted = false;

if (heroTitle && !heroTitle.querySelector(".char")) {
  const title = heroTitle.textContent.trim();
  heroTitle.setAttribute("aria-label", title);
  heroTitle.textContent = "";

  title.split("").forEach((letter, index) => {
    const span = document.createElement("span");
    span.className = "char";
    span.style.setProperty("--i", index);
    span.textContent = letter === " " ? "\u00a0" : letter;
    heroTitle.appendChild(span);
  });
}

const updateScrollProgress = () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
  root.style.setProperty("--scroll-progress", `${progress}%`);
};

window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 24);
  updateScrollProgress();
  if (heroBg) {
    heroBg.style.transform = `scale(1.1) translate3d(0, ${window.scrollY * 0.08}px, 0)`;
  }
});

updateScrollProgress();

window.addEventListener("pointermove", (event) => {
  const x = `${event.clientX}px`;
  const y = `${event.clientY}px`;
  root.style.setProperty("--mouse-x", x);
  root.style.setProperty("--mouse-y", y);
});

menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const filter = tab.dataset.filter;
    tabs.forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");

    cards.forEach((card) => {
      const visible = filter === "all" || card.dataset.category === filter;
      if (visible) {
        card.classList.remove("hidden");
        requestAnimationFrame(() => card.classList.add("visible"));
      } else {
        card.classList.remove("visible");
        setTimeout(() => card.classList.add("hidden"), 180);
      }
    });
  });
});

accordionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const panel = button.nextElementSibling;
    const isOpen = panel.classList.contains("open");

    document.querySelectorAll(".accordion-panel").forEach((item) => item.classList.remove("open"));
    accordionButtons.forEach((item) => item.classList.remove("active"));

    if (!isOpen) {
      panel.classList.add("open");
      button.classList.add("active");
    }
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.12 }
);

reveals.forEach((item) => observer.observe(item));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("section-lit", entry.isIntersecting);
    });
  },
  { threshold: 0.22 }
);

sections.forEach((section) => sectionObserver.observe(section));

const counterObserver = new IntersectionObserver(
  (entries) => {
    if (countersStarted) return;
    if (entries.some((entry) => entry.isIntersecting)) {
      countersStarted = true;
      counters.forEach((counter) => {
        const target = Number(counter.dataset.count);
        const duration = 1300;
        const start = performance.now();

        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          counter.textContent = Math.round(target * eased);
          if (progress < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      });
    }
  },
  { threshold: 0.45 }
);

counters.forEach((counter) => counterObserver.observe(counter));

tiltCards.forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 8;
    const rotateX = ((0.5 - y / rect.height)) * 8;

    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});
