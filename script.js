document.getElementById('year').textContent = new Date().getFullYear();

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Reveal on enter (zoom in from small + blur)
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 90}ms`;
  io.observe(el);
});

// Make sure the hero video plays
const video = document.querySelector('.hero-video');
if (video) { video.muted = true; video.play().catch(() => {}); }

if (!reduced) {
  const hero = document.querySelector('.hero');
  const heroContent = document.querySelector('.hero-content');
  const progress = document.querySelector('.progress');
  const frames = document.querySelectorAll('.zoom-frame');
  const copies = document.querySelectorAll('[data-zoom-copy]');
  const cards = document.querySelectorAll('.build, .pack, .acts li');
  let ticking = false;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  // 0 when element is below viewport, 0.5 centered, 1 when above
  const journey = (el) => {
    const r = el.getBoundingClientRect();
    return clamp01((window.innerHeight - r.top) / (window.innerHeight + r.height));
  };

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;

    // Scroll progress bar
    const max = document.documentElement.scrollHeight - vh;
    if (progress) progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;

    // HERO: video zooms IN hard, headline zooms OUT and fades as you scroll
    if (hero && video && heroContent) {
      const p = clamp01(y / vh);
      video.style.transform = `scale(${1 + p * 0.55}) translateY(${p * 60}px)`;
      heroContent.style.transform = `scale(${1 - p * 0.28}) translateY(${-p * 90}px)`;
      heroContent.style.opacity = `${1 - p * 1.15}`;
    }

    // SCENE IMAGES: zoom in as they enter, keep zooming through, tilt in 3D
    frames.forEach((frame, idx) => {
      const p = journey(frame);
      const img = frame.querySelector('img');
      const dir = idx % 2 === 0 ? 1 : -1;
      frame.style.transform =
        `scale(${0.78 + p * 0.34}) rotate(${dir * (1 - p) * 3.5}deg) rotateY(${dir * (0.5 - p) * 14}deg)`;
      frame.style.borderRadius = `${44 - p * 24}px`;
      if (img) img.style.transform = `scale(${1.45 - p * 0.45}) translateY(${(0.5 - p) * 46}px)`;
    });

    // SCENE COPY: slides + zooms from the opposite side
    copies.forEach((copy, idx) => {
      const p = journey(copy);
      const dir = idx % 2 === 0 ? 1 : -1;
      const settle = Math.sin(Math.min(p * 1.6, 1) * Math.PI / 2);
      copy.style.transform = `translateX(${dir * (1 - settle) * 90}px) scale(${0.86 + settle * 0.14})`;
      copy.style.opacity = `${0.15 + settle * 0.85}`;
    });

    // CARDS: pop-zoom as they cross the viewport
    cards.forEach((card) => {
      const p = journey(card);
      const pop = Math.sin(clamp01(p * 1.35) * Math.PI / 2);
      card.style.transform = `translateY(${(1 - pop) * 56}px) scale(${0.8 + pop * 0.2})`;
      card.style.opacity = `${0.1 + pop * 0.9}`;
    });
  };

  const onScroll = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}
