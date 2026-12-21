// Portafolio Eduth Mozo — interacciones
(() => {
  const GITHUB_USER = 'mozoeduth-source';

  // Año del footer
  document.getElementById('year').textContent = new Date().getFullYear();

  // Fondo de la barra al hacer scroll
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menú móvil
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  const setMenu = (open) => {
    links.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  };
  toggle.addEventListener('click', () => setMenu(!links.classList.contains('is-open')));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Aparición al hacer scroll
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  // Enlace activo en la barra
  const navAnchors = [...links.querySelectorAll('a[href^="#"]')];
  const sectionObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navAnchors.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => sectionObs.observe(s));

  // Videos: se reproducen solos al verse (funciona también en celular)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const videoObs = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting && !reduceMotion) target.play().catch(() => {});
      else target.pause();
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('video.autoplay').forEach(v => videoObs.observe(v));

  // Visor de imágenes
  const box = document.getElementById('lightbox');
  const boxImg = box.querySelector('img');
  document.querySelectorAll('.shot[data-full]').forEach(btn => {
    btn.addEventListener('click', () => {
      const img = btn.querySelector('img');
      boxImg.src = btn.dataset.full;
      boxImg.alt = img ? img.alt : '';
      boxImg.classList.toggle('pixel', !!img && img.classList.contains('pixel'));
      box.showModal();
    });
  });
  box.querySelector('.lightbox__close').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });

  // Repositorios de GitHub
  const LANG_COLORS = {
    JavaScript: '#f1e05a', TypeScript: '#3178c6', HTML: '#e34c26', CSS: '#563d7c', PHP: '#4F5D95',
    Python: '#3572A5', GDScript: '#355570', 'C#': '#178600', 'C++': '#f34b7d', C: '#555555', Vue: '#41b883'
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reposEl = document.getElementById('repos');
  const reposFallback = msg => {
    reposEl.innerHTML = `<p class="repos__msg">${msg} <a href="https://github.com/${GITHUB_USER}" target="_blank" rel="noopener" style="color:var(--cyan)">Ver perfil en GitHub →</a></p>`;
  };

  // Si la API tarda o falla, se queda la lista fija que ya viene en el HTML
  const ctrl = 'AbortController' in window ? new AbortController() : null;
  const timer = ctrl && setTimeout(() => ctrl.abort(), 8000);
  fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=pushed&per_page=30`, ctrl ? { signal: ctrl.signal } : {})
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(repos => {
      const list = repos.filter(r => !r.fork).slice(0, 6);
      if (!list.length) return;
      reposEl.innerHTML = list.map(r => `
        <a class="repo" href="${esc(r.html_url)}" target="_blank" rel="noopener">
          <span class="repo__name">${esc(r.name)}<svg class="ico"><use href="#i-external"/></svg></span>
          <p>${esc(r.description) || 'Sin descripción.'}</p>
          <span class="repo__meta">
            ${r.language ? `<span class="repo__lang" style="--lang:${LANG_COLORS[r.language] || 'var(--cyan)'}">${esc(r.language)}</span>` : ''}
            ${r.stargazers_count ? `<span><svg class="ico"><use href="#i-star"/></svg>${r.stargazers_count}</span>` : ''}
          </span>
        </a>`).join('');
    })
    .catch(() => { if (!reposEl.querySelector('.repo')) reposFallback('No se pudieron cargar los repositorios.'); })
    .finally(() => timer && clearTimeout(timer));
})();
