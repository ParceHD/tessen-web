// Contacto de TESSEN. Es el único archivo que hay que tocar para conectar el formulario y WhatsApp.
const CONTACTO = {
  // Clave de https://web3forms.com (gratis: la envían a tu correo). Con ella, el mensaje llega directo.
  // Vacía: se abre la aplicación de correo del visitante con el mensaje ya redactado.
  web3forms: 'd0300784-3346-41b3-9463-9683ea32f1b2',
  // Con prefijo y sin espacios, por ejemplo '34600000000'. Vacío: el botón de WhatsApp no se muestra.
  whatsapp: '',
  email: 'tessenconsulting@gmail.com'
};

(() => {
  const form = document.getElementById('contactForm');
  const estado = document.getElementById('contactStatus');
  const pasos = [...form.querySelectorAll('.paso')];
  const barras = form.querySelectorAll('.paso-barras i');
  const atras = document.getElementById('pasoAtras');
  const siguiente = document.getElementById('pasoSiguiente');
  const opciones = [...form.querySelectorAll('[data-servicio]')];
  const medir = (nombre, datos) => { if (typeof gtag === 'function') gtag('event', nombre, datos); };
  const v = (n) => form[n].value.trim();
  let paso = 0, cambiado = 0, elegida = null, enviando = false;

  const elegir = (o) => {
    elegida = o;
    opciones.forEach(x => x.setAttribute('aria-pressed', String(x === o)));
  };
  const pedido = new URLSearchParams(location.search).get('servicio');
  elegir(opciones.find(o => o.dataset.servicio === pedido) || null);

  const avisar = (texto, campo) => {
    estado.textContent = texto;
    estado.classList.toggle('error', Boolean(texto));
    form.querySelectorAll('[aria-invalid]').forEach(c => c.removeAttribute('aria-invalid'));
    if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
  };

  const ir = (n) => {
    paso = n;
    cambiado = Date.now();
    avisar('');
    pasos.forEach((p, i) => { p.hidden = i !== n; });
    barras.forEach((b, i) => b.classList.toggle('hecho', i <= n));
    document.getElementById('pasoTexto').textContent = `Paso ${n + 1} de ${pasos.length}`;
    atras.hidden = n === 0;
    siguiente.textContent = n === pasos.length - 1 ? 'Enviar' : 'Siguiente';
    // En el paso de elegir, tocar una opción ya avanza: el botón solo hace falta si hay una marcada.
    siguiente.hidden = n === 2 && !elegida;
    (n < 2 ? pasos[n].querySelector('input') : pasos[n].querySelector('legend')).focus({ preventScroll: true });
    if (form.getBoundingClientRect().top < 80) form.scrollIntoView({ block: 'start' });
  };

  const valido = () => {
    if (paso === 0 && !v('nombre')) { avisar('Escribe tu nombre para continuar.', form.nombre); return false; }
    if (paso === 1) {
      if (!v('telefono') && !v('email')) { avisar('Déjanos un teléfono o un correo para poder contestarte.', form.telefono); return false; }
      if (v('telefono') && v('telefono').replace(/\D/g, '').length < 9) { avisar('Revisa el teléfono: faltan números.', form.telefono); return false; }
      if (!form.email.validity.valid) { avisar('Revisa el correo: parece que falta algo.', form.email); return false; }
    }
    return true;
  };

  form.addEventListener('input', () => { if (!enviando) avisar(''); });

  opciones.forEach(o => o.addEventListener('click', () => {
    if (Date.now() - cambiado < 350) return;
    elegir(o);
    ir(3);
  }));
  atras.addEventListener('click', () => { if (!enviando) ir(paso - 1); });

  if (CONTACTO.whatsapp) {
    document.querySelectorAll('[data-whatsapp]').forEach(p => {
      const a = p.querySelector('a');
      a.href = `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent('Hola, os escribo desde la web. Me dedico a ')}`;
      a.addEventListener('click', () => medir('contacto_whatsapp', {}));
      p.hidden = false;
    });
  }
  document.querySelectorAll('a[href^="mailto:"]').forEach(a => a.addEventListener('click', () => medir('contacto_email', {})));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    // Evita que un doble toque salte un paso o envíe sin querer.
    if (enviando || Date.now() - cambiado < 350 || !valido()) return;
    if (paso === 2 && !elegida) return;
    if (paso < pasos.length - 1) { ir(paso + 1); return; }
    if (form.botcheck.checked) return;

    const servicio = elegida.textContent;
    const mensaje = v('mensaje') || 'Sin mensaje';
    const asunto = `Consulta desde la web: ${servicio}`;
    const cuerpo = `Nombre: ${v('nombre')}\nTeléfono: ${v('telefono') || '-'}\nCorreo: ${v('email') || '-'}\nQuiere: ${servicio}\n\n${mensaje}`;
    const correo = `mailto:${CONTACTO.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;

    if (!CONTACTO.web3forms) {
      location.href = correo;
      avisar('');
      estado.textContent = `Hemos abierto tu correo con el mensaje listo: solo falta enviarlo. Si no se ha abierto, escríbenos a ${CONTACTO.email}.`;
      medir('contacto_correo_abierto', { servicio: elegida.dataset.servicio });
      return;
    }

    const datos = { access_key: CONTACTO.web3forms, subject: asunto, from_name: 'Web de TESSEN', nombre: v('nombre'), telefono: v('telefono') || '-', servicio, mensaje };
    if (v('email')) { datos.email = v('email'); datos.replyto = v('email'); }
    enviando = true;
    siguiente.disabled = atras.disabled = true;
    avisar('');
    estado.textContent = 'Enviando…';
    try {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(datos)
      });
      if (!r.ok || !(await r.json()).success) throw new Error('envío');
      medir('generate_lead', { servicio: elegida.dataset.servicio });
      const hecho = document.getElementById('contactoEnviado');
      document.getElementById('enviadoTitulo').textContent = `Gracias, ${v('nombre')}. Hemos recibido tu consulta.`;
      const via = v('email') && v('telefono') ? 'por teléfono o por correo' : v('email') ? `en ${v('email')}` : `en el ${v('telefono')}`;
      document.getElementById('enviadoTexto').textContent = `Te contestaremos en menos de 24 horas, ${via}.`;
      form.reset();
      form.hidden = true;
      hecho.hidden = false;
      hecho.focus({ preventScroll: true });
      if (hecho.getBoundingClientRect().top < 80) hecho.scrollIntoView({ block: 'start' });
    } catch (err) {
      avisar('No hemos podido enviar el mensaje. ');
      const a = document.createElement('a');
      a.href = correo; a.className = 'text-link'; a.textContent = 'Envíalo desde tu correo';
      estado.append(a);
    } finally {
      enviando = false;
      siguiente.disabled = atras.disabled = false;
    }
  });
})();
