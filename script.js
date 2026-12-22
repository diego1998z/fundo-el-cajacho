/*
 * Configuración comercial centralizada.
 * Agregá el número con código de país, sin +, espacios ni guiones.
 * Ejemplo Perú: "519XXXXXXXX".
 */
const SITE_CONFIG = {
  whatsappNumber: "51993931475",
  whatsappMessage:
    "Hola, quisiera consultar disponibilidad en Fundo El Cajacho. Fecha: ___ / Personas: ___ / Modalidad: por horas, full day o estadía.",
};

const doc = document;
const body = doc.body;
const header = doc.querySelector("[data-header]");
const menuToggle = doc.querySelector(".menu-toggle");
const mainNav = doc.querySelector(".main-nav");
const toast = doc.querySelector(".toast");

doc.querySelector("[data-year]").textContent = new Date().getFullYear();

const showToast = (message) => {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("is-visible"), 4200);
};

const closeMenu = () => {
  body.classList.remove("menu-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.querySelector(".sr-only").textContent = "Abrir menú";
};

menuToggle.addEventListener("click", () => {
  const open = body.classList.toggle("menu-open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.querySelector(".sr-only").textContent = open ? "Cerrar menú" : "Abrir menú";
});

mainNav.addEventListener("click", (event) => {
  if (event.target.matches("a")) closeMenu();
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && body.classList.contains("menu-open")) closeMenu();
});

const updateHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

doc.querySelectorAll("[data-whatsapp]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!SITE_CONFIG.whatsappNumber) {
      showToast(
        "El número de WhatsApp todavía no fue configurado. Agregalo en SITE_CONFIG dentro de script.js.",
      );
      return;
    }

    const url = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(SITE_CONFIG.whatsappMessage)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  });
});

const galleryTrack = doc.getElementById("gallery-track");
const galleryControls = doc.querySelector("[data-gallery-controls]");
const galleryProgress = galleryControls?.querySelector("[data-gallery-progress]");
const galleryPlayback = galleryControls?.querySelector("[data-gallery-playback]");
const [firstSlide, secondSlide] = galleryTrack?.querySelectorAll(".gallery-item") ?? [];
if (firstSlide && secondSlide && galleryProgress && galleryPlayback) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canObserve = "IntersectionObserver" in window;
  const activePointers = new Set();
  const galleryLightbox = doc.querySelector(".lightbox");
  let visible = false;
  let paused = false;
  let timer;
  let drag;
  let suppressClick = false;

  const step = () => Math.max(1, secondSlide.offsetLeft - firstSlide.offsetLeft);
  const lastOffset = () => galleryTrack.scrollWidth - galleryTrack.clientWidth;
  const atEnd = () => galleryTrack.scrollLeft >= lastOffset() - 1;
  const position = () => Math.round(galleryTrack.scrollLeft / step());
  const goTo = (index) => galleryTrack.scrollTo({
    left: index * step(),
    behavior: reducedMotion.matches ? "instant" : "smooth",
  });

  const updateGallery = () => {
    const count = 1 + Math.round(lastOffset() / step());
    if (galleryProgress.childElementCount !== count) {
      galleryProgress.replaceChildren(...Array.from({ length: count }, () => doc.createElement("span")));
    }
    for (const [index, dot] of Array.from(galleryProgress.children).entries()) {
      dot.classList.toggle("is-current", position() === index);
    }
    galleryPlayback.hidden = reducedMotion.matches || !canObserve;
    galleryPlayback.setAttribute("aria-label", paused ? "Reproducir carrusel" : "Pausar carrusel");
    galleryPlayback.firstElementChild.textContent = paused ? "▶" : "Ⅱ";
  };

  const canAdvance = () => visible && !paused && !doc.hidden && !reducedMotion.matches &&
    !activePointers.size && !galleryLightbox?.open && !galleryTrack.querySelector(":focus-visible") &&
    !galleryTrack.matches(":focus-visible") && lastOffset() > 1;

  const scheduleGallery = () => {
    window.clearTimeout(timer);
    if (!canAdvance()) return;
    timer = window.setTimeout(() => {
      if (!canAdvance()) return;
      if (atEnd()) galleryTrack.scrollTo({ left: 0, behavior: "instant" });
      else goTo(position() + 1);
      scheduleGallery();
    }, 3600);
  };

  galleryControls.hidden = false;
  galleryTrack.classList.add("is-enhanced");
  updateGallery();
  if (canObserve) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.55;
      scheduleGallery();
    }, { threshold: 0.55 }).observe(galleryTrack);
  }
  galleryPlayback.addEventListener("click", () => {
    paused = !paused;
    updateGallery();
    scheduleGallery();
  });
  reducedMotion.addEventListener("change", () => { updateGallery(); scheduleGallery(); });
  doc.addEventListener("visibilitychange", scheduleGallery);
  window.addEventListener("resize", () => { updateGallery(); scheduleGallery(); });
  galleryTrack.addEventListener("scroll", () => { updateGallery(); scheduleGallery(); }, { passive: true });
  galleryTrack.addEventListener("focusin", scheduleGallery);
  galleryTrack.addEventListener("focusout", () => window.setTimeout(scheduleGallery));
  galleryLightbox?.addEventListener("close", scheduleGallery);
  galleryTrack.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    goTo(position() + (event.key === "ArrowLeft" ? -1 : 1));
    scheduleGallery();
  });

  galleryTrack.addEventListener("dragstart", (event) => event.preventDefault());
  galleryTrack.addEventListener("pointerdown", (event) => {
    suppressClick = false;
    activePointers.add(event.pointerId);
    scheduleGallery();
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, start: galleryTrack.scrollLeft, index: position(), active: false };
  });
  galleryTrack.addEventListener("pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId || event.buttons !== 1) return;
    const distance = drag.x - event.clientX;
    if (!drag.active) {
      if (Math.abs(distance) < 8) return;
      drag.active = true;
      galleryTrack.classList.add("is-dragging");
      galleryTrack.setPointerCapture(event.pointerId);
    }
    galleryTrack.scrollLeft = drag.start + distance;
  });
  const endDrag = (event) => {
    if (!activePointers.delete(event.pointerId)) return;
    if (drag?.id === event.pointerId) {
      if (drag.active) {
        suppressClick = true;
        galleryTrack.classList.remove("is-dragging");
        const distance = drag.x - event.clientX;
        const direction = event.type === "pointerup" && Math.abs(distance) >= 28 ? Math.sign(distance) : 0;
        goTo(drag.index + direction);
      }
      drag = undefined;
    }
    scheduleGallery();
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  galleryTrack.addEventListener("click", (event) => {
    if (!suppressClick || event.detail === 0) return;
    event.stopPropagation();
    event.preventDefault();
    suppressClick = false;
  }, true);
}

const routeMap = doc.querySelector(".map-visual");
if (routeMap && "IntersectionObserver" in window && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  const routeObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    routeMap.classList.add("is-route-visible");
    routeObserver.disconnect();
  }, { threshold: 0.55 });
  routeObserver.observe(routeMap);
}

const lightbox = doc.querySelector(".lightbox");
const lightboxImage = lightbox.querySelector("img");

doc.querySelectorAll("[data-lightbox]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const thumbnail = trigger.querySelector("img");
    lightboxImage.src = trigger.dataset.lightbox;
    lightboxImage.alt = thumbnail?.alt || "Imagen ampliada";
    lightbox.showModal();
  });
});

lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});

doc.querySelectorAll(".faq-list details").forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    doc.querySelectorAll(".faq-list details[open]").forEach((other) => {
      if (other !== item) other.removeAttribute("open");
    });
  });
});

const enablePointerEffects = () => {
  doc.querySelectorAll(".magnetic").forEach((element) => {
    element.addEventListener("pointermove", (event) => {
      const rect = element.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      window.gsap?.to(element, { x: x * 0.15, y: y * 0.15, duration: 0.35, ease: "power2.out" });
    });

    element.addEventListener("pointerleave", () => {
      window.gsap?.to(element, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1, 0.45)" });
    });
  });

  doc.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      window.gsap?.to(card, {
        rotateY: x * 7,
        rotateX: y * -7,
        y: -5,
        duration: 0.45,
        ease: "power2.out",
        transformPerspective: 900,
      });
    });

    card.addEventListener("pointerleave", () => {
      window.gsap?.to(card, { rotateX: 0, rotateY: 0, y: 0, duration: 0.7, ease: "power3.out" });
    });
  });
};

const initGsap = () => {
  if (!window.gsap || !window.ScrollTrigger) {
    console.info("GSAP no está disponible; el contenido permanece completamente accesible.");
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();
  const progress = doc.querySelector(".scroll-progress span");

  gsap.to(progress, {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { start: 0, end: "max", scrub: 0.2 },
  });

  mm.add(
    {
      desktop: "(min-width: 721px)",
      mobile: "(max-width: 720px)",
      reduceMotion: "(prefers-reduced-motion: reduce)",
    },
    (context) => {
      const { desktop, reduceMotion } = context.conditions;

      if (reduceMotion) {
        gsap.set(".reveal-up, .reveal-lines, .image-reveal", { clearProps: "all" });
        return;
      }

      const intro = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.15 });
      intro
        .from(".site-header", { y: -90, autoAlpha: 0, duration: 0.9 })
        .from(".hero-eyebrow", { y: 18, autoAlpha: 0, duration: 0.65 }, "-=0.45")
        .from(".hero h1", { y: 65, autoAlpha: 0, duration: 1.15 }, "-=0.4")
        .from(".hero-lead", { y: 25, autoAlpha: 0, duration: 0.75 }, "-=0.65")
        .from(".hero-actions .button", { y: 20, autoAlpha: 0, stagger: 0.12, duration: 0.65 }, "-=0.45")
        .from(".hero-meta > div", { y: 20, autoAlpha: 0, stagger: 0.1, duration: 0.55 }, "-=0.4");

      gsap.to(".hero-media img", {
        yPercent: desktop ? 15 : 7,
        scale: 1,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 },
      });

      gsap.utils.toArray(".reveal-up").forEach((element) => {
        gsap.from(element, {
          y: 42,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray(".reveal-lines").forEach((element) => {
        gsap.from(element, {
          y: 55,
          autoAlpha: 0,
          clipPath: "inset(0 0 100% 0)",
          duration: 1.05,
          ease: "power4.out",
          scrollTrigger: { trigger: element, start: "top 86%", once: true },
        });
      });

      gsap.utils.toArray(".image-reveal").forEach((figure) => {
        const image = figure.querySelector("img");
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: figure, start: "top 84%", once: true },
        });
        timeline
          .from(figure, { clipPath: "inset(0 0 100% 0 round 22px)", duration: 1.2, ease: "power4.inOut" })
          .from(image, { scale: 1.16, duration: 1.35, ease: "power3.out" }, 0.08);
      });

      gsap.from(".experience-card", {
        y: 70,
        autoAlpha: 0,
        stagger: 0.13,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".experience-grid", start: "top 82%", once: true },
      });

      gsap.from(".amenity-list li", {
        x: -30,
        autoAlpha: 0,
        stagger: 0.09,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: { trigger: ".amenity-list", start: "top 82%", once: true },
      });

      const count = doc.querySelector("[data-count]");
      const counter = { value: 0 };
      gsap.to(counter, {
        value: Number(count.dataset.count),
        duration: 1.7,
        ease: "power2.out",
        scrollTrigger: { trigger: count, start: "top 88%", once: true },
        onUpdate: () => {
          count.textContent = String(Math.round(counter.value)).padStart(2, "0");
        },
      });

      gsap.utils.toArray(".gallery-item").forEach((item, index) => {
        gsap.from(item, {
          y: 38 + index * 8,
          autoAlpha: 0,
          duration: 0.85,
          delay: index * 0.06,
          ease: "power3.out",
          scrollTrigger: { trigger: ".gallery-grid", start: "top 82%", once: true },
        });
      });

      if (desktop) {
        gsap.to(".statement-image > img", {
          yPercent: -9,
          ease: "none",
          scrollTrigger: { trigger: ".statement-image", start: "top bottom", end: "bottom top", scrub: 1 },
        });

        gsap.to(".cta-bg img", {
          yPercent: -12,
          ease: "none",
          scrollTrigger: { trigger: ".cta", start: "top bottom", end: "bottom top", scrub: 1 },
        });

        gsap.to(".floating-note", {
          y: -40,
          ease: "none",
          scrollTrigger: { trigger: ".statement-image", start: "top bottom", end: "bottom top", scrub: 1 },
        });
      }
    },
  );

  enablePointerEffects();
  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
};

if (doc.fonts?.ready) {
  doc.fonts.ready.then(initGsap);
} else {
  window.addEventListener("load", initGsap, { once: true });
}
