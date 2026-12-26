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
  const elegir = (v) => {
    guardar(v);
    if (v === 'accepted') analitica(); else sinAnalitica();
    aviso.classList.remove('visible');
    pintar();
  };
  document.getElementById('cookieAccept').addEventListener('click', () => elegir('accepted'));
  document.getElementById('cookieReject').addEventListener('click', () => elegir('rejected'));
  document.querySelectorAll('#cookiePrefs').forEach(b => b.addEventListener('click', () => aviso.classList.add('visible')));
  if (!leer()) setTimeout(() => aviso.classList.add('visible'), 600);
  pintar();

  const bloques = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { bloques.forEach(el => el.classList.add('in')); return; }
  const obs = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); } }), { threshold: 0.08 });
  bloques.forEach(el => obs.observe(el));
})();
