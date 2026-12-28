// Menú, aviso de cookies y aparición de bloques, común a todas las páginas.
// Google Analytics solo se carga después de aceptar las cookies.
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }

(() => {
  const ID = 'G-J443FP3D2H';
  const CLAVE = 'tessen_cookie_consent';
  const leer = () => { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } };
  const guardar = (v) => { try { localStorage.setItem(CLAVE, v); } catch (e) {} };

  let cargada = false;
  const analitica = () => {
    window['ga-disable-' + ID] = false;
    if (cargada) return;
    cargada = true;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', ID);
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.append(s);
  };
  const sinAnalitica = () => {
    window['ga-disable-' + ID] = true;
    document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => n.startsWith('_ga')).forEach(n => {
      ['', '; domain=.tessenconsulting.com', '; domain=tessenconsulting.com'].forEach(d => {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  };
  if (leer() === 'accepted') analitica();

  const burger = document.getElementById('burger');
  const menu = document.getElementById('navLinks');
  const abrir = (si) => { menu.classList.toggle('open', si); burger.setAttribute('aria-expanded', si); };
  burger.addEventListener('click', () => abrir(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) abrir(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { abrir(false); burger.focus(); } });

  const aviso = document.getElementById('cookieBanner');
  const estado = document.getElementById('cookieState');
  const pintar = () => {
    if (estado) estado.textContent = 'Estado actual: ' + ({ accepted: 'analítica aceptada', rejected: 'analítica rechazada' }[leer()] || 'sin elegir todavía');
  };
  // El botón de WhatsApp sube mientras el aviso de cookies está abierto, para que se vean los dos.
  const colocar = () => document.documentElement.style.setProperty('--alto-aviso', (aviso.classList.contains('visible') ? aviso.offsetHeight : 0) + 'px');
  const mostrarAviso = () => { aviso.classList.add('visible'); colocar(); };
  addEventListener('resize', colocar);
  const elegir = (v) => {
    guardar(v);
    if (v === 'accepted') analitica(); else sinAnalitica();
    aviso.classList.remove('visible');
    colocar();
    pintar();
  };
  document.getElementById('cookieAccept').addEventListener('click', () => elegir('accepted'));
  document.getElementById('cookieReject').addEventListener('click', () => elegir('rejected'));
  document.querySelectorAll('#cookiePrefs').forEach(b => b.addEventListener('click', mostrarAviso));
  if (!leer()) setTimeout(mostrarAviso, 600);
  pintar();

  document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a => a.addEventListener('click', () => {
    if (leer() === 'accepted') gtag('event', 'contacto_whatsapp', {});
  }));

  const bloques = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { bloques.forEach(el => el.classList.add('in')); return; }
  const obs = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); } }), { threshold: 0.08 });
  bloques.forEach(el => obs.observe(el));

  // Dentro del formulario ya hay un botón de WhatsApp: mientras se ve, el fijo se aparta para no tapar «Siguiente».
  const fijo = document.querySelector('.wa-flotante');
  const enForm = document.getElementById('waForm');
  if (fijo && enForm) new IntersectionObserver(([e]) => fijo.classList.toggle('oculto', e.isIntersecting), { threshold: 0.9 }).observe(enForm);
})();
