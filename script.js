// Menú móvil — compartido por las 5 páginas.
// La pestaña activa se marca en el HTML de cada página con class="active".
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');

burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
});

menu.addEventListener('click', (e) => {
  if (e.target.tagName === 'A') {
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }
});

// ── Repositorio de módulos (material.html) ────────────────────────
// "Próximamente" pasa a "Disponible" en cuanto el módulo tiene al menos
// un archivo publicado en su <ul class="files">.
const mods = document.querySelectorAll('.mod');
let done = 0;
mods.forEach((mod) => {
  if (!mod.querySelector('.files li')) return;
  done += 1;
  const badge = mod.querySelector('.badge');
  if (badge) {
    badge.textContent = 'Disponible';
    badge.classList.add('on');
  }
});

// Presentaciones en Google Drive: el visor (iframe) se crea recién cuando
// alguien pulsa "Ver presentación", para no cargar 10 visores al abrir la página.
document.addEventListener('click', (e) => {
  const boton = e.target.closest('.deck-ver');
  if (!boton) return;
  const id = boton.dataset.drive || '';
  if (!/^[\w-]{10,}$/.test(id)) return; // ID vacío o con formato inválido
  const deck = boton.closest('.deck');
  let marco = deck.querySelector('.deck-frame');
  if (!marco) {
    marco = document.createElement('div');
    marco.className = 'deck-frame';
    marco.id = `visor-${id}`;
    const iframe = document.createElement('iframe');
    iframe.src = `https://drive.google.com/file/d/${id}/preview`;
    iframe.title = deck.querySelector('.deck-name')?.textContent.trim() || 'Presentación';
    iframe.allow = 'fullscreen';
    iframe.allowFullscreen = true;
    marco.appendChild(iframe);
    deck.appendChild(marco);
    boton.setAttribute('aria-controls', marco.id);
  } else {
    marco.hidden = !marco.hidden;
  }
  const abierto = !marco.hidden;
  boton.setAttribute('aria-expanded', String(abierto));
  boton.textContent = abierto ? 'Ocultar presentación' : 'Ver presentación';
});

// Contador de módulos publicados.
const counter = document.getElementById('repo-count');
if (counter) counter.textContent = `${done} de ${mods.length}`;

// ── Detalles visuales ─────────────────────────────────────────────
// Todo lo de aquí abajo es decorativo: si el JS no corre, o si la
// persona pidió menos animaciones, la página se ve igual de completa.
const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Sombra en la barra al hacer scroll.
const nav = document.getElementById('nav');
const alScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
alScroll();
window.addEventListener('scroll', alScroll, { passive: true });

// 2. Aparición progresiva de los bloques al entrar en pantalla.
if (!quieto && 'IntersectionObserver' in window) {
  const bloques = document.querySelectorAll(
    '.card, .navcard, .mod, .person, .doc, .checks li, .modules li, .timeline li, .aliados-logos li, .contact-card, .callout, .cta-box, .faq, .tablewrap, .banner'
  );
  bloques.forEach((el) => el.classList.add('will-reveal'));

  const vigia = new IntersectionObserver((entradas) => {
    entradas.forEach((e, i) => {
      if (!e.isIntersecting) return;
      // pequeño desfase para que los elementos de una fila no aparezcan de golpe
      setTimeout(() => e.target.classList.add('revealed'), Math.min(i, 5) * 55);
      vigia.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

  bloques.forEach((el) => vigia.observe(el));
}

// 3. Las cifras de la portada cuentan hacia arriba la primera vez que se ven.
const cifras = document.querySelectorAll('.stats dd');
if (cifras.length && !quieto && 'IntersectionObserver' in window) {
  const contar = (el) => {
    const partes = el.textContent.trim().match(/^(\D*)(\d+)(\D*)$/);
    if (!partes) return;
    const [, antes, numero, despues] = partes;
    const fin = parseInt(numero, 10);
    const inicio = performance.now();
    const duracion = 900;

    const paso = (ahora) => {
      const t = Math.min((ahora - inicio) / duracion, 1);
      const suave = 1 - Math.pow(1 - t, 3);
      el.textContent = antes + Math.round(fin * suave) + despues;
      if (t < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };

  const vigiaCifras = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      contar(e.target);
      vigiaCifras.unobserve(e.target);
    });
  }, { threshold: 0.5 });

  cifras.forEach((el) => vigiaCifras.observe(el));
}

// 4. Botón para volver arriba.
const arriba = document.createElement('button');
arriba.type = 'button';
arriba.className = 'totop';
arriba.setAttribute('aria-label', 'Volver arriba');
document.body.appendChild(arriba);

arriba.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' });
});

const verBoton = () => arriba.classList.toggle('show', window.scrollY > 700);
verBoton();
window.addEventListener('scroll', verBoton, { passive: true });
