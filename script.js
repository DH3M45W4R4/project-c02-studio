/* C02 Studio — interaksi halaman */
document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.navbar');
  const toggle = document.querySelector('.navbar-toggle');
  const links = [...document.querySelectorAll('.nav-link')];
  const WA_URL = 'https://wa.me/6281578747446';

  /* ---------- Elemen tambahan ---------- */
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  document.body.prepend(progress);

  const toTop = document.createElement('button');
  toTop.type = 'button';
  toTop.className = 'to-top';
  toTop.setAttribute('aria-label', 'Kembali ke atas');
  toTop.innerHTML = '<i class="bi bi-arrow-up"></i>';
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.body.append(toTop);

  const wa = document.createElement('a');
  wa.className = 'wa-float';
  wa.href = WA_URL;
  wa.target = '_blank';
  wa.rel = 'noopener noreferrer';
  wa.setAttribute('aria-label', 'Chat admin lewat WhatsApp');
  wa.innerHTML = '<i class="bi bi-whatsapp"></i><span>Chat Admin</span>';
  document.body.append(wa);

  /* ---------- Menu mobile ---------- */
  const setMenu = (open) => {
    if (!header || !toggle) return;
    header.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Tutup Menu' : 'Buka Menu');
  };

  toggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenu(!header.classList.contains('open'));
  });
  links.forEach((l) => l.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', (e) => {
    if (header && !header.contains(e.target)) setMenu(false);
  });

  /* ---------- Link aktif sesuai section ---------- */
  const sections = links
    .map((link) => {
      const id = link.hash.slice(1);
      // #hero membungkus seluruh halaman, jadi pakai .hero untuk beranda
      const el = id === 'hero' ? document.querySelector('.hero') : document.getElementById(id);
      return el ? { link, el } : null;
    })
    .filter(Boolean);

  /* ---------- Saat scroll ---------- */
  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 600);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);

    let current = sections[0];
    sections.forEach((s) => {
      if (s.el.getBoundingClientRect().top <= 140) current = s;
    });
    links.forEach((l) => l.classList.toggle('active', current && l === current.link));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Animasi muncul ---------- */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    const targets = document.querySelectorAll(
      '.hero-text > *, .hero-image, #tentang > *, .benefits-section .text-center,' +
      '.benefits-section .row > div, #program .text-center, #program .row > div,' +
      '.splide, #FAQ > h3, #FAQ > p, #FAQ .accordion, .footer-col'
    );
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach((el) => {
      const i = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.style.setProperty('--d', `${(i % 6) * 0.08}s`);
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  /* ---------- Spotlight mengikuti kursor di kartu ---------- */
  document.querySelectorAll('.benefit-card, .class-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Lightbox galeri ---------- */
  const imgs = [...document.querySelectorAll('.splide img')];
  let lb = null;
  let idx = 0;

  if (imgs.length) {
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Pratinjau foto');
    lb.innerHTML = `
      <button type="button" class="lightbox-close" aria-label="Tutup"><i class="bi bi-x-lg"></i></button>
      <button type="button" class="lightbox-nav prev" aria-label="Foto sebelumnya"><i class="bi bi-chevron-left"></i></button>
      <img alt="">
      <button type="button" class="lightbox-nav next" aria-label="Foto berikutnya"><i class="bi bi-chevron-right"></i></button>`;
    document.body.append(lb);

    const lbImg = lb.querySelector('img');
    const show = (i) => {
      idx = (i + imgs.length) % imgs.length;
      lbImg.src = imgs[idx].src;
      lbImg.alt = imgs[idx].alt || `Foto galeri ${idx + 1}`;
    };
    const open = (i) => {
      show(i);
      lb.classList.add('show');
      document.body.style.overflow = 'hidden';
      lb.querySelector('.lightbox-close').focus();
    };
    lb.close = () => {
      lb.classList.remove('show');
      document.body.style.overflow = '';
      imgs[idx]?.focus();
    };
    lb.step = (d) => show(idx + d);

    imgs.forEach((img, i) => {
      img.tabIndex = 0;
      img.addEventListener('click', () => open(i));
      img.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
      });
    });

    lb.querySelector('.lightbox-close').addEventListener('click', lb.close);
    lb.querySelector('.prev').addEventListener('click', () => lb.step(-1));
    lb.querySelector('.next').addEventListener('click', () => lb.step(1));
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  }

  /* ---------- Keyboard ---------- */
  document.addEventListener('keydown', (e) => {
    if (lb && lb.classList.contains('show')) {
      if (e.key === 'Escape') lb.close();
      if (e.key === 'ArrowLeft') lb.step(-1);
      if (e.key === 'ArrowRight') lb.step(1);
      return;
    }
    if (e.key === 'Escape') setMenu(false);
  });
});