(function () {
  var TELEFONO = '50769552019';
  var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Aparición suave ----------
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    var ojo = new IntersectionObserver(function (lista) {
      lista.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visto'); ojo.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.ver').forEach(function (el) { ojo.observe(el); });
  }

  // ---------- Brillos y mariposas que vuelan al abrir ----------
  var lienzo = $('magia'), ctx = lienzo.getContext('2d');
  var brillos = [], enjambre = [];
  var alas = ['img/mariposa-rosa-1.webp', 'img/mariposa-2.webp', 'img/mariposa-rosa-2.webp', 'img/mariposa-oro.webp'].map(function (ruta) {
    var i = new Image(); i.src = ruta; return i;
  });
  function medir() {
    lienzo.width = window.innerWidth; lienzo.height = window.innerHeight;
  }
  medir();
  window.addEventListener('resize', medir);
  for (var k = 0; k < 34; k++) {
    brillos.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: 0.0002 + Math.random() * 0.0005, f: Math.random() * 6.3 });
  }
  // Mariposas que pasean todo el tiempo por la pantalla
  var paseo = [];
  for (var n = 0; n < 9; n++) {
    paseo.push({ x: Math.random(), y: Math.random(), v: 0.0006 + Math.random() * 0.0008, lado: n % 2 ? 1 : -1,
      t: 22 + Math.random() * 20, f: Math.random() * 6.3, img: alas[n % 3] });
  }
  function dibujar(m, x, y, ahora, giro) {
    if (!m.img.complete || !m.img.naturalWidth) return;
    var alto = m.t * m.img.naturalHeight / m.img.naturalWidth;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(giro);
    ctx.scale(0.45 + 0.55 * Math.abs(Math.sin(ahora / 120 + m.f)), 1);
    ctx.drawImage(m.img, -m.t / 2, -alto / 2, m.t, alto);
    ctx.restore();
  }
  function soltarMariposas() {
    for (var i = 0; i < 18; i++) {
      enjambre.push({
        x: lienzo.width * (0.2 + Math.random() * 0.6), y: lienzo.height * (0.75 + Math.random() * 0.4),
        vx: (Math.random() - 0.5) * 3.4, vy: -(2.4 + Math.random() * 3),
        t: 26 + Math.random() * 40, f: Math.random() * 6.3, img: alas[i % alas.length]
      });
    }
  }
  function pintar(ahora) {
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    brillos.forEach(function (b) {
      b.y -= b.v; if (b.y < 0) b.y = 1;
      ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(ahora / 900 + b.f));
      ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#f0a8d8'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(b.x * lienzo.width, b.y * lienzo.height, b.r, 0, 6.3); ctx.fill();
    });
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    ctx.globalAlpha = 0.85;
    paseo.forEach(function (m) {
      m.x += m.v * m.lado; m.y -= m.v * 0.35;
      if (m.x > 1.1) m.x = -0.1; if (m.x < -0.1) m.x = 1.1; if (m.y < -0.1) m.y = 1.1;
      dibujar(m, m.x * lienzo.width, m.y * lienzo.height + Math.sin(ahora / 520 + m.f) * 26, ahora, m.lado * 0.25);
    });
    ctx.globalAlpha = 1;
    enjambre = enjambre.filter(function (m) { return m.y > -90; });
    enjambre.forEach(function (m) {
      m.x += m.vx + Math.sin(ahora / 260 + m.f); m.y += m.vy;
      dibujar(m, m.x, m.y, ahora, 0);
    });
    // El código QR queda siempre despejado para poder escanearlo
    var qrCaja = $('qrDrive');
    if (!qrCaja.hidden) {
      var r = qrCaja.getBoundingClientRect();
      ctx.clearRect(r.left, r.top, r.width, r.height);
    }
    requestAnimationFrame(pintar);
  }
  if (!sinMovimiento) requestAnimationFrame(pintar);

  // ---------- Abrir y música ----------
  var audio = $('musica'), botonMusica = $('boton-musica');
  function estado() { botonMusica.classList.toggle('pausada', audio.paused); }
  audio.addEventListener('play', estado);
  audio.addEventListener('pause', estado);
  var video = $('intro'), abierta = false;
  function entrar() {
    if (abierta) return;
    abierta = true;
    video.pause();
    $('sobre').classList.add('fuera');
    document.body.classList.remove('cerrado');
    if (!sinMovimiento) soltarMariposas();
  }
  $('abrir').addEventListener('click', function () {
    audio.play().catch(estado);
    botonMusica.hidden = false;
    this.hidden = true;
    $('saltar').hidden = false;
    video.play().catch(entrar);
  });
  // El nombre aparece cuando la mariposa ya está quieta sobre el papel
  video.addEventListener('timeupdate', function () {
    if (video.currentTime >= 4.5) $('intro-nombre').classList.add('visible');
  });
  video.addEventListener('ended', function () { setTimeout(entrar, 600); });
  video.addEventListener('error', function () { $('abrir').addEventListener('click', entrar); });
  $('saltar').addEventListener('click', entrar);
  botonMusica.addEventListener('click', function () {
    if (audio.paused) audio.play().catch(estado); else audio.pause();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) audio.pause();
  });

  // ---------- Cuenta regresiva (hora de Panamá) ----------
  var cuenta = $('cuenta'), fin = new Date(cuenta.dataset.fecha).getTime();
  function actualizar() {
    var s = Math.max(0, Math.floor((fin - Date.now()) / 1000));
    var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    Object.keys(v).forEach(function (u) {
      cuenta.querySelector('[data-u="' + u + '"]').textContent = u === 'd' ? v[u] : String(v[u]).padStart(2, '0');
    });
  }
  actualizar();
  setInterval(actualizar, 1000);

  // ---------- Pase personal: ?n=Nombre&p=2 ----------
  var C = window.INVITACION || {};
  var SCRIPT = String(C.scriptUrl || '').trim();
  var ps = new URLSearchParams(location.search);
  // Un nombre escrito TODO EN MAYÚSCULAS (o todo en minúsculas) se muestra con mayúscula solo al inicio de cada palabra
  function nombreBonito(t) {
    if (t !== t.toUpperCase() && t !== t.toLowerCase()) return t;
    return t.toLowerCase().replace(/(^|[\s\-(\/.&])(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); })
      .replace(/ (De|Del|Y|E)(?= )/g, function (m) { return m.toLowerCase(); });
  }
  var invitado = nombreBonito((ps.get('n') || '').trim().slice(0, 100));
  var pases = Math.min(20, Math.max(0, parseInt(ps.get('p'), 10) || 0));
  var tope = pases || 10;
  if (invitado || pases) {
    $('pase').hidden = false;
    if (invitado) { $('pase-nombre').textContent = invitado; $('nombre').value = $('de').value = invitado; }
    if (pases) {
      $('pase-num').textContent = pases;
      $('pase-texto').textContent = pases === 1 ? 'puesto reservado para ti' : 'puestos reservados en tu honor';
      $('puestos').max = pases; $('puestos').value = pases;
    }
  }
  // Envío a la hoja de Google cuando config.js tiene scriptUrl
  function guardar(datos) {
    return fetch(SCRIPT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(datos) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error); });
  }
  function avisar(el, texto) { el.textContent = texto; el.hidden = false; }

  // ---------- Confirmación ----------
  var form = $('rsvp');
  form.addEventListener('change', function (e) {
    if (e.target.name === 'va') $('caja-puestos').hidden = e.target.value === 'no';
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nombre = $('nombre').value.trim(), puestos = Number($('puestos').value);
    var marcada = form.querySelector('input[name=va]:checked'), va = marcada && marcada.value === 'si';
    var falla = !nombre ? 'Escribe tu nombre y apellido.'
      : !marcada ? 'Marca si podrás asistir o no.'
      : va && !(Number.isInteger(puestos) && puestos >= 1 && puestos <= tope) ? 'La cantidad de puestos va de 1 a ' + tope + '.' : '';
    $('error').textContent = falla;
    $('error').hidden = !falla;
    if (falla) return;
    if (SCRIPT) {
      var b = form.querySelector('button');
      b.disabled = true; avisar($('error'), 'Enviando…');
      guardar({ action: 'rsvp', nombre: nombre, asiste: va ? 'si' : 'no', personas: va ? puestos : 0, puestos: pases || '', invitado: invitado })
        .then(function () { avisar($('error'), va ? '¡Gracias, ' + nombre + '! Tu asistencia quedó confirmada.' : 'Gracias por avisarnos, ' + nombre + '. ¡Te extrañaremos!'); })
        .catch(function () { avisar($('error'), 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.'); })
        .then(function () { b.disabled = false; });
      return;
    }
    var texto = (va ? 'Hola, confirmo mi asistencia' : 'Hola, no podré asistir') + ' a los XV de Liz Marie (30 de enero de 2027).\nNombre: ' + nombre + (va ? '\nPuestos: ' + puestos : '');
    window.open('https://wa.me/' + TELEFONO + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  });

  // ---------- Playlist y mensaje (por WhatsApp) ----------
  function enviar(texto) {
    window.open('https://wa.me/' + TELEFONO + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  }
  $('form-cancion').addEventListener('submit', function (e) {
    e.preventDefault();
    var cancion = $('cancion').value.trim();
    $('cancion-error').textContent = 'Escribe la canción que quieres escuchar.';
    $('cancion-error').hidden = !!cancion;
    if (cancion && SCRIPT) {
      guardar({ action: 'cancion', cancion: cancion, nombre: invitado || $('nombre').value.trim() || $('de').value.trim() })
        .then(function () { avisar($('cancion-error'), '¡Gracias! Tu canción ya está en la playlist.'); $('cancion').value = ''; })
        .catch(function () { avisar($('cancion-error'), 'No se pudo enviar. Inténtalo de nuevo.'); });
    } else if (cancion) enviar('🎶 Canción para la playlist de los XV de Liz Marie: ' + cancion);
  });
  $('form-mensaje').addEventListener('submit', function (e) {
    e.preventDefault();
    var de = $('de').value.trim(), texto = $('texto').value.trim();
    $('mensaje-error').textContent = 'Escribe tu nombre y tu mensaje.';
    $('mensaje-error').hidden = !!(de && texto);
    if (!(de && texto)) return;
    var porWhatsApp = function () { enviar('💌 Mensaje para la quinceañera Liz Marie\nDe: ' + de + '\n' + texto); };
    if (!SCRIPT) return porWhatsApp();
    var b = e.target.querySelector('button');
    b.disabled = true; avisar($('mensaje-error'), 'Enviando…');
    guardar({ action: 'mensaje', nombre: de, mensaje: texto })
      .then(function () { avisar($('mensaje-error'), '¡Gracias, ' + de + '! Tu mensaje quedó guardado.'); $('texto').value = ''; })
      .catch(function () {
        avisar($('mensaje-error'), 'No se pudo guardar. ');
        var enlace = document.createElement('button');
        enlace.type = 'button'; enlace.className = 'boton'; enlace.textContent = 'Enviar por WhatsApp'; enlace.onclick = porWhatsApp;
        $('mensaje-error').appendChild(enlace);
      })
      .then(function () { b.disabled = false; });
  });

  // ---------- Galería de fotos (Drive) ----------
  var drive = ((window.INVITACION || {}).drive || '').trim();
  if (drive) {
    var boton = $('btnDrive'), qr = $('qrDrive');
    boton.href = qr.href = drive;
    qr.querySelector('img').src = 'img/qr-drive.png';
    boton.hidden = qr.hidden = false;
    $('drivePronto').hidden = true;
  }

  // ---------- Fondo según la parte de la invitación ----------
  var capas = document.querySelectorAll('.capa');
  function fondo() {
    var medio = window.innerHeight / 2;
    var i = $('galeria').getBoundingClientRect().top < medio ? 2
      : $('ubicacion').getBoundingClientRect().top < medio ? 1 : 0;
    capas.forEach(function (c, n) { c.classList.toggle('activa', n === i); });
  }
  window.addEventListener('scroll', fondo, { passive: true });
  fondo();
})();
