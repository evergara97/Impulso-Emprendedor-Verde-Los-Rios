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

// 5. La ruta de los 10 módulos como un río (portada).
// Traza un cauce que serpentea entre las paradas y se va llenando de agua
// a medida que la persona baja. Sin JS se ven los tramos punteados del CSS.
const ruta = document.querySelector('.ruta');
if (ruta && 'SVGElement' in window) {
  const NS = 'http://www.w3.org/2000/svg';
  const paradas = [...ruta.querySelectorAll('li')];
  ruta.classList.add('has-river');

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'ruta-river');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML =
    '<defs><linearGradient id="river-grad" gradientUnits="userSpaceOnUse">' +
    '<stop offset="0" stop-color="#cfe38a"/><stop offset=".55" stop-color="#8db33c"/><stop offset="1" stop-color="#7cc6dc"/>' +
    '</linearGradient>' +
    '<mask id="river-mask" maskUnits="userSpaceOnUse" x="-50" y="-50" width="5000" height="5000">' +
    '<path fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/></mask></defs>' +
    '<path class="river-bed"/><path class="river-water"/><path class="river-shine" mask="url(#river-mask)"/>';
  ruta.prepend(svg);
  const [mascara, cauce, agua, brillo] = svg.querySelectorAll('path');
  const grad = svg.querySelector('linearGradient');

  let largo = 0;
  let hitos = []; // fracción del recorrido en la que el río alcanza cada parada

  // centro de cada hoja numerada, relativo a la lista
  const puntos = () => {
    const base = ruta.getBoundingClientRect();
    return paradas.map((li) => {
      const r = li.querySelector('.ruta-n').getBoundingClientRect();
      return [r.left - base.left + r.width / 2, r.top - base.top + r.height / 2];
    });
  };

  // curva suave (Catmull-Rom) con meandros: entre cada par de paradas se
  // agrega un punto desplazado hacia un lado, alternando la orilla
  let ancho = 0;
  const trazar = (pts) => {
    const conMeandros = [];
    pts.forEach((p, i) => {
      conMeandros.push(p);
      const q = pts[i + 1];
      if (!q) return;
      const dx = q[0] - p[0], dy = q[1] - p[1];
      const d = Math.hypot(dx, dy) || 1;
      // cambio de fila con el texto bajo la hoja: el río rodea el texto por el borde
      if (Math.abs(dy) > Math.abs(dx) * 2 && ancho > 520) {
        const borde = p[0] > ancho / 2 ? ancho + 6 : -18;
        conMeandros.push([borde, (p[1] + q[1]) / 2]);
        return;
      }
      const amp = Math.min(26, d * 0.16) * (i % 2 ? 1 : -1);
      conMeandros.push([(p[0] + q[0]) / 2 - (dy / d) * amp, (p[1] + q[1]) / 2 + (dx / d) * amp]);
    });
    const P = conMeandros;
    let d = `M${P[0][0]} ${P[0][1]}`;
    const segmentos = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
      segmentos.push(d);
    }
    return { d, segmentos };
  };

  const medir = () => {
    const pts = puntos();
    ancho = ruta.getBoundingClientRect().width;
    const { d, segmentos } = trazar(pts);
    [mascara, cauce, agua, brillo].forEach((p) => p.setAttribute('d', d));
    const b = ruta.getBoundingClientRect();
    grad.setAttribute('x1', 0); grad.setAttribute('y1', 0);
    grad.setAttribute('x2', b.width); grad.setAttribute('y2', b.height);
    largo = agua.getTotalLength();
    agua.style.strokeDasharray = mascara.style.strokeDasharray = `${largo} ${largo}`;
    // cada parada real está en los segmentos pares (los impares son meandros)
    const tmp = document.createElementNS(NS, 'path');
    svg.appendChild(tmp);
    hitos = pts.map((_, i) => {
      if (i === 0) return 0;
      tmp.setAttribute('d', segmentos[i * 2 - 1]);
      return tmp.getTotalLength() / largo;
    });
    tmp.remove();
    avanzar();
  };

  const avanzar = () => {
    let t = 1;
    if (!quieto) {
      const r = ruta.getBoundingClientRect();
      const vh = window.innerHeight;
      // empieza cuando la ruta asoma y termina cuando su final pasa el 60% de la pantalla
      t = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.25)));
    }
    agua.style.strokeDashoffset = mascara.style.strokeDashoffset = String(largo * (1 - t));
    paradas.forEach((li, i) => li.classList.toggle('reached', hitos[i] <= t + 0.001));
  };

  let pendiente = false;
  window.addEventListener('scroll', () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => { avanzar(); pendiente = false; });
  }, { passive: true });
  window.addEventListener('resize', medir);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir);
  medir();
}
