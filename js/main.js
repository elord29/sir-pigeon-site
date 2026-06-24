function smoothScrollTo(target) {
  const el = document.querySelector(target);
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const offset = window.scrollY + rect.top - 12;
  window.scrollTo({
    top: offset,
    behavior: "auto",
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const bgImage = document.querySelector(".bg-image");
  const heroCenter = document.querySelector(".hero-center");
  const cornerBird = document.querySelector(".corner-bird");
  const cornerLaptop = document.querySelector(".corner-laptop");
  const heroSection = document.querySelector(".hero");
  const storySection = document.querySelector(".section.story");
  const heroHint = heroSection ? heroSection.querySelector(".scroll-hint") : null;
  const storyHint = storySection ? storySection.querySelector(".scroll-hint") : null;

  // кнопки с data-scroll
  document.querySelectorAll("[data-scroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-scroll");
      if (target) smoothScrollTo(target);
    });
  });

  // звук при наведении на верхние кнопки
  const hoverSound = new Audio("media/hover.wav");
  hoverSound.volume = 0.18; // тихий, но слышимый

  const playHover = () => {
    try {
      hoverSound.currentTime = 0;
      hoverSound.play().catch(() => {});
    } catch (e) {}
  };


  document
    .querySelectorAll(".pill-row .pill, .pill-row .pill-more")
    .forEach((el) => {
      el.addEventListener("mouseenter", () => {
        playHover();
      });
      el.addEventListener("click", () => {
        playHover();
      });
    });

  // параллакс при скролле (фон + хиро)
  let lastScrollY = window.scrollY;
  let ticking = false;

  const onScrollFrame = () => {
    const scrollY = lastScrollY;
    const h = window.innerHeight || 1;
    const progress = Math.min(1, Math.max(0, scrollY / h)); // 0..1

    if (bgImage) {
      const blur = 4.3 + progress * 3.0; // 4.3px -> ~7.3px
      const scale = 1.06 + progress * 0.03;
      bgImage.style.filter = `blur(${blur}px)`;
      bgImage.style.transform = `scale(${scale})`;
    }

    if (heroCenter) {
      const translate = progress * -20;
      const opacity = 1 - progress * 0.15;
      const extraBlur = progress * 0.9;
      heroCenter.style.transform = `translateY(${translate}px)`;
      heroCenter.style.opacity = opacity.toString();
      heroCenter.style.filter = `blur(${extraBlur}px)`;
    }

    // fade hints & corners by section visibility
    const hWin = h;
    const maxDist = hWin * 0.6;

    if (heroSection) {
      const rect = heroSection.getBoundingClientRect();
      const dist = Math.abs(rect.bottom - hWin);
      let o = 1 - Math.min(1, dist / maxDist);
      o = Math.max(0, Math.min(1, o));
      if (heroHint) heroHint.style.opacity = o;
      if (cornerBird) cornerBird.style.opacity = o;
      if (cornerLaptop) cornerLaptop.style.opacity = o;
    }

    if (storySection && storyHint) {
      const rect = storySection.getBoundingClientRect();
      const dist = Math.abs(rect.bottom - hWin);
      let o = 1 - Math.min(1, dist / maxDist);
      o = Math.max(0, Math.min(1, o));
      storyHint.style.opacity = o;
    }

    ticking = false;
  };

  window.addEventListener("scroll", () => {
    lastScrollY = window.scrollY;
    if (!ticking) {
      window.requestAnimationFrame(onScrollFrame);
      ticking = true;
    }
  });

  // стартовый вызов, чтобы сразу применить эффекты
  onScrollFrame();

  
  const polaroids = document.querySelectorAll(".dossier-polaroid");

  // параллакс от движения мыши для голубя, ноута и полароидов
  window.addEventListener("mousemove", (e) => {
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    const x = e.clientX / w - 0.5; // -0.5..0.5
    const y = e.clientY / h - 0.5;

    const maxShift = 26; // чуть мягче параллакс
    const shiftX = x * maxShift;
    const shiftY = y * maxShift * 0.8;

    if (cornerBird) {
      cornerBird.style.transform = `translate(${shiftX}px, ${shiftY}px)`;
    }
    if (cornerLaptop) {
      cornerLaptop.style.transform = `translate(${-shiftX}px, ${shiftY}px)`;
    }

    if (polaroids.length) {
      polaroids.forEach((el) => {
        let baseRotate = 0;
        if (el.classList.contains("dossier-polaroid-left")) baseRotate = -6;
        if (el.classList.contains("dossier-polaroid-center")) baseRotate = 2;
        if (el.classList.contains("dossier-polaroid-right")) baseRotate = 6;

        const depth = 10; // сила эффекта для полароидов
        const px = x * depth;
        const py = y * depth;
        const extraTilt = x * 4; // чуть вертим по оси z влево/вправо

        if (el.classList.contains("dossier-polaroid-center")) {
          el.style.transform = `translateX(-50%) translate(${px}px, ${py}px) rotate(${baseRotate + extraTilt}deg)`;
        } else {
          el.style.transform = `translate(${px}px, ${py}px) rotate(${baseRotate + extraTilt}deg)`;
        }
      });
    }
  });

});