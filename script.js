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
// Cada módulo con data-video muestra la miniatura de YouTube y un botón
// de reproducción. El iframe se carga sólo al pulsarlo, así la página no
// pide nada a YouTube mientras nadie vea el video.
document.querySelectorAll('.mod').forEach((mod) => {
  const box = mod.querySelector('.video');
  const id = (box && box.dataset.video || '').trim();
  const title = (box && box.dataset.title) || 'este módulo';

  if (id) {
    box.style.backgroundImage = `url(https://img.youtube.com/vi/${id}/hqdefault.jpg)`;

    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'video-play';
    play.setAttribute('aria-label', `Reproducir la grabación de ${title}`);
    box.appendChild(play);

    play.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      frame.title = `Grabación de ${title}`;
      frame.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      box.replaceChildren(frame);
      box.style.backgroundImage = 'none';
    });
  }

  // "Próximamente" pasa a "Disponible" en cuanto haya video o archivos.
  const badge = mod.querySelector('.badge');
  const hasFiles = !!mod.querySelector('.files li');
  if (badge && (id || hasFiles)) {
    badge.textContent = 'Disponible';
    badge.classList.add('on');
  }
});

// Contador de módulos publicados.
const counter = document.getElementById('repo-count');
if (counter) {
  const mods = document.querySelectorAll('.mod');
  const done = [...mods].filter((m) => {
    const box = m.querySelector('.video');
    return (box && box.dataset.video || '').trim() || m.querySelector('.files li');
  }).length;
  counter.textContent = `${done} de ${mods.length}`;
}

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
    '.card, .navcard, .mod, .person, .doc, .checks li, .modules li, .timeline li, .aliados-logos li, .speaker-card, .callout, .cta-box, .faq, .tablewrap, .banner, .form-section'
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

// ── Formulario de postulación (inscripcion.html) ──────────────────
// Campos condicionales: la beca de movilización sólo aplica fuera de
// Valdivia, su fundamento sólo si se solicita, y los campos "Otra/Otro"
// sólo cuando corresponde. Sin JS, estos campos quedan ocultos porque
// son casos particulares; el resto del formulario funciona igual.
const formPostulacion = document.getElementById('form-postulacion');
if (formPostulacion) {
  const comuna = formPostulacion.querySelector('#comuna');
  const campoBeca = formPostulacion.querySelector('#campo-beca');
  const campoFundamento = formPostulacion.querySelector('#campo-beca-fundamento');
  const fundamentoInput = formPostulacion.querySelector('#beca_fundamento');

  const actualizarBeca = () => {
    const fueraDeValdivia = comuna.value && comuna.value !== 'Valdivia';
    campoBeca.hidden = !fueraDeValdivia;
    if (!fueraDeValdivia) {
      campoBeca.querySelectorAll('input[name="beca_movilizacion"]').forEach((r) => { r.checked = false; });
      campoFundamento.hidden = true;
      fundamentoInput.value = '';
    }
  };
  comuna.addEventListener('change', actualizarBeca);
  actualizarBeca();

  formPostulacion.querySelectorAll('input[name="beca_movilizacion"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      const solicitaBeca = radio.value.startsWith('Sí') && radio.checked;
      campoFundamento.hidden = !solicitaBeca;
      if (!solicitaBeca) fundamentoInput.value = '';
    });
  });

  // Campos "Otra/Otro" con texto libre.
  const alternarOtro = (nombreRadio, valorOtro, selectorCampo) => {
    const campo = formPostulacion.querySelector(selectorCampo);
    const input = campo.querySelector('input, textarea');
    formPostulacion.querySelectorAll(`input[name="${nombreRadio}"]`).forEach((radio) => {
      radio.addEventListener('change', () => {
        const mostrar = radio.checked && radio.value === valorOtro;
        if (radio.checked) {
          campo.hidden = !mostrar;
          if (!mostrar) input.value = '';
        }
      });
    });
  };
  alternarOtro('nacionalidad', 'Otra', '#campo-nacionalidad-otra');
  alternarOtro('sector_economico', 'Otro', '#campo-sector-otro');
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
