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
  const boton = form.querySelector('button[type="submit"]');
  const medir = (nombre, datos) => { if (typeof gtag === 'function') gtag('event', nombre, datos); };

  const pedido = new URLSearchParams(location.search).get('servicio');
  if (pedido && [...form.servicio.options].some(o => o.value === pedido)) form.servicio.value = pedido;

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
    if (form.botcheck.checked) return;
    const v = (n) => form[n].value.trim();
    const servicio = form.servicio.selectedOptions[0].textContent;
    const asunto = `Consulta desde la web: ${servicio}`;
    const cuerpo = `Nombre: ${v('nombre')}\nEmail: ${v('email')}\nTeléfono: ${v('telefono') || '-'}\nNecesita: ${servicio}\n\n${v('mensaje')}`;
    const correo = `mailto:${CONTACTO.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;

    if (!CONTACTO.web3forms) {
      location.href = correo;
      estado.textContent = `Hemos abierto tu correo con el mensaje listo: solo falta enviarlo. Si no se ha abierto, escríbenos a ${CONTACTO.email}.`;
      medir('contacto_correo_abierto', { servicio: form.servicio.value });
      return;
    }

    boton.disabled = true;
    estado.textContent = 'Enviando…';
    try {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: CONTACTO.web3forms, subject: asunto, from_name: 'Web de TESSEN', replyto: v('email'), nombre: v('nombre'), email: v('email'), telefono: v('telefono'), servicio, mensaje: v('mensaje') })
      });
      if (!r.ok || !(await r.json()).success) throw new Error('envío');
      medir('generate_lead', { servicio: form.servicio.value });
      form.reset();
      estado.textContent = 'Mensaje enviado. Te respondemos en menos de 24 horas.';
    } catch (err) {
      estado.textContent = 'No hemos podido enviar el mensaje. ';
      const a = document.createElement('a');
      a.href = correo; a.className = 'text-link'; a.textContent = 'Envíalo desde tu correo';
      estado.append(a);
    } finally {
      boton.disabled = false;
    }
  });
})();
