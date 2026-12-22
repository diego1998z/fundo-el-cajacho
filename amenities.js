(() => {
  const section = document.getElementById("comodidades");
  if (!section) return;

  const links = [...section.querySelectorAll(".amenity-list a")];
  const panel = section.querySelector(".amenities-visuals");
  const playback = panel.querySelector("[data-amenity-playback]");
  const status = panel.querySelector("[data-amenity-status]");
  const figures = links.map((link) => document.getElementById(link.hash.slice(1)));
  if (figures.length < 2 || figures.some((figure) => !panel.contains(figure))) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canObserve = "IntersectionObserver" in window;
  const initial = links.findIndex((link) => link.hash === window.location.hash);
  let current = Math.max(0, initial);
  let paused = initial !== -1;
  let visible = false;
  let timer;

  const show = (index) => {
    current = index;
    figures.forEach((figure, i) => {
      figure.hidden = i !== index;
      if (i === index) links[i].setAttribute("aria-current", "true");
      else links[i].removeAttribute("aria-current");
    });
  };

  const schedule = () => {
    window.clearTimeout(timer);
    playback.hidden = motion.matches || !canObserve;
    playback.textContent = paused ? "Reanudar rotación" : "Pausar rotación";
    if (paused || !visible || document.hidden || motion.matches) return;

    timer = window.setTimeout(() => {
      show((current + 1) % figures.length);
      schedule();
    }, 5000);
  };

  links.forEach((link, index) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      paused = true;
      show(index);
      status.textContent = `Mostrando: ${figures[index].querySelector("figcaption").textContent}`;
      schedule();

      const bounds = panel.getBoundingClientRect();
      if (bounds.top >= window.innerHeight) {
        figures[index].scrollIntoView({ block: "start", behavior: motion.matches ? "instant" : "smooth" });
      }
    });
  });

  playback.addEventListener("click", () => {
    paused = !paused;
    schedule();
  });
  motion.addEventListener("change", schedule);
  document.addEventListener("visibilitychange", schedule);

  panel.classList.add("is-enhanced");
  show(current);
  schedule();
  if (canObserve) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.25;
      schedule();
    }, { threshold: 0.25 });
    observer.observe(panel);
  }
})();
