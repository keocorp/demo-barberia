// ---------- Configuración ----------
// En la web de un cliente real: poner su WhatsApp en NEGOCIO_WHATSAPP y cambiar DEMO a false.
const DEMO = true;
const NEGOCIO_WHATSAPP = '51999000000';
const BALMES_WHATSAPP = '51974467392';
const MENSAJE_BALMES = 'Hola Leandro, vi la demo de la barbería y quiero una web así para mi negocio.';
// Horario: día (0 = domingo) -> [abre, cierra] en horas
const HORARIO = { 0: [10, 18], 1: [10, 21], 2: [10, 21], 3: [10, 21], 4: [10, 21], 5: [10, 21], 6: [10, 21] };

const SERVICIOS = [
  { id: 'corte', nombre: 'Corte', info: 'Fade, clásico o con tijera', precio: 30, min: 40 },
  { id: 'corte-barba', nombre: 'Corte y barba', info: 'Con toalla caliente', precio: 45, min: 60 },
  { id: 'barba', nombre: 'Solo barba', info: 'Perfilado y navaja', precio: 20, min: 25 },
  { id: 'nino', nombre: 'Corte de niño', info: 'Hasta 12 años', precio: 25, min: 30 },
];
const EXTRAS = [
  { id: 'diseno', nombre: 'Diseño o líneas', precio: 10 },
  { id: 'cejas', nombre: 'Cejas', precio: 10 },
  { id: 'lavado', nombre: 'Lavado y masaje', precio: 15 },
];
const BARBEROS = [
  { id: 'kevin', nombre: 'Kevin', especialidad: 'Fades y degradados', texto: 'El más pedido para fades limpios y diseños con navaja.' },
  { id: 'luis', nombre: 'Luis', especialidad: 'Clásicos con tijera', texto: '15 años cortando. Ideal si quieres un corte de oficina que dure.' },
  { id: 'mateo', nombre: 'Mateo', especialidad: 'Barba y perfilado', texto: 'Barbas con toalla caliente y perfilado a navaja.' },
];

const wa = (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
const $ = (s) => document.querySelector(s);

// ---------- Contacto con BALMES CODE y diálogo de demo ----------
document.querySelectorAll('[data-contacto-balmes]').forEach((a) => { a.href = wa(BALMES_WHATSAPP, MENSAJE_BALMES); a.target = '_blank'; a.rel = 'noopener'; });
const dialogo = $('[data-dialogo]');
const enviar = (texto) => {
  if (!DEMO) { window.open(wa(NEGOCIO_WHATSAPP, texto), '_blank', 'noopener'); return; }
  dialogo.querySelector('[data-dialogo-mensaje]').textContent = texto;
  dialogo.showModal();
};
dialogo.querySelector('[data-cerrar]').addEventListener('click', () => dialogo.close());
dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });

// ---------- Pintar opciones, precios y barberos ----------
const opcion = (name, valor, nombre, info, derecha, checked) => `
  <label class="opcion"><input type="radio" name="${name}" value="${valor}" ${checked ? 'checked' : ''}>
    <span class="opcion__caja"><span><span class="opcion__nombre">${nombre}</span><span class="opcion__info">${info}</span></span>${derecha ? `<span class="opcion__precio">${derecha}</span>` : ''}</span>
  </label>`;
$('[data-servicios]').innerHTML = SERVICIOS.map((s, i) => opcion('servicio', s.id, s.nombre, `${s.info} · ${s.min} min`, `S/ ${s.precio}`, i === 0)).join('');
$('[data-extras]').innerHTML = EXTRAS.map((x) => `<label class="chip"><input type="checkbox" name="extra" value="${x.id}"><span>${x.nombre} +S/ ${x.precio}</span></label>`).join('');
$('[data-barberos]').innerHTML = [...BARBEROS.map((b) => opcion('barbero', b.id, b.nombre, b.especialidad, '', false)), opcion('barbero', 'cualquiera', 'El que esté libre', 'Más horas disponibles', '', true)].join('');
$('[data-pizarra]').innerHTML = [...SERVICIOS.map((s) => `<li><span class="nombre">${s.nombre}<small>${s.info}</small></span><span class="precio">S/ ${s.precio}</span></li>`),
  ...EXTRAS.map((x) => `<li><span class="nombre">${x.nombre}<small>Adicional</small></span><span class="precio">S/ ${x.precio}</span></li>`)].join('');
$('[data-fichas]').innerHTML = BARBEROS.map((b) => `<li><h3>${b.nombre}</h3><p class="especialidad">${b.especialidad}</p><p>${b.texto}</p></li>`).join('');

// ---------- Hora de Lima ----------
const ahoraEnLima = () => {
  const v = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v.weekday), horas: Number(v.hour) + Number(v.minute) / 60, fecha: `${v.year}${v.month}${v.day}` };
};
const formatoHora = (h) => { const hh = Math.floor(h), mm = h % 1 ? '30' : '00'; return `${hh % 12 || 12}:${mm} ${hh < 12 ? 'a. m.' : 'p. m.'}`; };
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

// Ocupación de ejemplo: siempre igual para el mismo día, barbero y hora
const ocupada = (fecha, barbero, h) => {
  let x = 0; for (const c of `${fecha}${barbero}${h}`) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  return x % 100 < (barbero === 'cualquiera' ? 15 : 40);
};

// ---------- Reserva ----------
const form = $('[data-reserva]');
const leer = () => {
  const d = new FormData(form);
  const servicio = SERVICIOS.find((s) => s.id === d.get('servicio'));
  const extras = EXTRAS.filter((x) => d.getAll('extra').includes(x.id));
  const barbero = d.get('barbero');
  return { servicio, extras, barbero, dia: Number(d.get('dia')), hora: d.get('hora') ? Number(d.get('hora')) : null };
};

const pintarHoras = () => {
  const { barbero, dia, hora } = leer();
  const ahora = ahoraEnLima();
  const d = (ahora.dia + dia) % 7;
  const [abre, cierra] = HORARIO[d];
  const fecha = dia === 0 ? ahora.fecha : `${ahora.fecha}+1`;
  const desde = dia === 0 ? Math.max(abre, Math.ceil((ahora.horas + 0.25) * 2) / 2) : abre;
  const lista = [];
  for (let h = desde; h <= cierra - 0.5; h += 0.5) lista.push(h);
  const cont = $('[data-horas]');
  if (!lista.length) { cont.innerHTML = '<p class="horas__vacio">Por hoy ya no quedan horas. Mira las de mañana.</p>'; resumir(); return; }
  cont.innerHTML = lista.map((h) => {
    const ocup = ocupada(fecha, barbero, h);
    return `<label class="hora"><input type="radio" name="hora" value="${h}" ${ocup ? 'disabled' : ''} ${!ocup && h === hora ? 'checked' : ''} aria-label="${formatoHora(h)}${ocup ? ', ocupada' : ''}"><span>${formatoHora(h).replace(' a. m.', ' am').replace(' p. m.', ' pm')}</span></label>`;
  }).join('');
  resumir();
};

const resumir = () => {
  const { servicio, extras, barbero, dia, hora } = leer();
  const total = servicio.precio + extras.reduce((s, x) => s + x.precio, 0);
  $('[data-total]').textContent = `S/ ${total}`;
  const conQuien = barbero === 'cualquiera' ? 'el barbero que esté libre' : BARBEROS.find((b) => b.id === barbero).nombre;
  const que = [servicio.nombre.toLowerCase(), ...extras.map((x) => x.nombre.toLowerCase())].join(' + ');
  const btn = $('[data-confirmar]');
  if (hora === null) {
    $('[data-resumen]').textContent = `${servicio.nombre}${extras.length ? ' + ' + extras.length + ' adicional' + (extras.length > 1 ? 'es' : '') : ''} con ${conQuien}. Elige una hora.`;
    btn.disabled = true; return null;
  }
  const cuando = `${dia === 0 ? 'hoy' : 'mañana'} a las ${formatoHora(hora)}`;
  // La hora ya termina en "a. m." o "p. m.", así que no se agrega otro punto
  $('[data-resumen]').textContent = `${que.charAt(0).toUpperCase() + que.slice(1)} con ${conQuien}, ${cuando}`;
  btn.disabled = false;
  return { que, conQuien, cuando, total };
};

form.addEventListener('change', (e) => {
  if (['barbero', 'dia'].includes(e.target.name)) pintarHoras(); else resumir();
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const r = resumir(); if (!r) return;
  enviar(`Hola, quiero reservar ${r.que} con ${r.conQuien}, ${r.cuando} Total: S/ ${r.total}. ¿Me confirman?`);
});
pintarHoras();

// ---------- ¿Abierto ahora? ----------
const actualizarEstado = () => {
  const { dia, horas } = ahoraEnLima();
  const [abre, cierra] = HORARIO[dia];
  const el = $('[data-estado]');
  const abierto = horas >= abre && horas < cierra;
  el.classList.toggle('abierto', abierto); el.classList.toggle('cerrado', !abierto);
  if (abierto) el.textContent = `Abierto ahora, hasta las ${formatoHora(cierra)}`;
  else if (horas < abre) el.textContent = `Cerrado. Abrimos hoy a las ${formatoHora(abre)}`;
  else { const m = (dia + 1) % 7; el.textContent = `Cerrado. Abrimos el ${DIAS[m]} a las ${formatoHora(HORARIO[m][0])}`; }
  document.querySelectorAll('[data-horario] tr').forEach((tr) => tr.classList.toggle('hoy', tr.dataset.fila === (dia === 0 ? 'domingo' : 'semana')));
};
actualizarEstado();
setInterval(actualizarEstado, 60000);
