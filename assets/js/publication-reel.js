(() => {
  const reel = document.querySelector("[data-publication-reel]");
  if (!reel) return;

  const slides = [...reel.querySelectorAll("[data-publication-slide]")];
  if (slides.length < 2) return;

  const controls = reel.querySelector("[data-publication-controls]");
  const position = reel.querySelector("[data-publication-position]");
  const announcement = reel.querySelector("[data-publication-announcement]");
  const previous = reel.querySelector("[data-publication-previous]");
  const next = reel.querySelector("[data-publication-next]");
  const toggle = reel.querySelector("[data-publication-toggle]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let current = 0;
  let playing = !reducedMotion.matches;
  let hovered = false;
  let timer;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== current;
    });
    position.textContent = `${current + 1} / ${slides.length}`;
  }

  function scheduleSlide() {
    clearTimeout(timer);
    const activeElement = document.activeElement;
    const focusInside = activeElement !== toggle && reel.contains(activeElement);
    if (!playing || hovered || focusInside || document.hidden) return;

    timer = setTimeout(() => {
      showSlide(current + 1);
      scheduleSlide();
    }, 5000);
  }

  function setPlaying(value) {
    playing = value;
    toggle.textContent = playing ? "Pause" : "Play";
    toggle.setAttribute("aria-label", playing ? "Pause publication rotation" : "Play publication rotation");
    scheduleSlide();
  }

  function step(direction) {
    showSlide(current + direction);
    const title = slides[current].querySelector(".publication-reel__paper").getAttribute("aria-label");
    announcement.textContent = `Publication ${current + 1} of ${slides.length}. ${title}`;
    scheduleSlide();
  }

  previous.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  toggle.addEventListener("click", () => setPlaying(!playing));

  reel.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovered = true;
    scheduleSlide();
  });
  reel.addEventListener("pointerleave", () => {
    hovered = false;
    scheduleSlide();
  });
  reel.addEventListener("focusin", scheduleSlide);
  reel.addEventListener("focusout", () => setTimeout(scheduleSlide, 0));
  document.addEventListener("visibilitychange", scheduleSlide);
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) setPlaying(false);
  });

  showSlide(0);
  reel.classList.add("publication-reel--ready");
  controls.hidden = false;
  setPlaying(playing);
})();
