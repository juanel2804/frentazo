(() => {
  'use strict';

  const NIVELES = {
    casual: {
      nombre: 'Casual', detalle: 'pases sin límite · palabras comunes',
      pases: Infinity, restaAlPasar: false
    },
    dificil: {
      nombre: 'Difícil', detalle: '3 pases · casi todo palabras duras',
      pases: 3, restaAlPasar: false
    },
    pesadilla: {
      nombre: 'Pesadilla', detalle: '1 pase · pasar te quita un punto · solo lo más duro',
      pases: 1, restaAlPasar: true
    }
  };

  // Umbrales del giroscopio. "v" es la componente vertical de la normal de la pantalla:
  // 0 con el cel derecho en la frente, -1 con la pantalla mirando al piso, +1 mirando al techo.
  const UMBRAL_ACIERTO = -0.5;
  const UMBRAL_PASAR = 0.5;
  const ZONA_NEUTRA = 0.25;
  const DURACION_RETRO = 750;
  const LIMITES = {
    duracion: { min: 30, max: 600, paso: 30, defecto: 120 },
    cuenta: { min: 3, max: 15, paso: 1, defecto: 5 }
  };

  const $ = (sel) => document.querySelector(sel);
  const pantallas = ['menu', 'listo', 'juego', 'fin'].reduce((acc, id) => (acc[id] = $('#' + id), acc), {});

  const guardado = leer('frentazo.ajustes', {});
  const estado = {
    nivel: NIVELES[guardado.nivel] ? guardado.nivel : 'dificil',
    cats: new Set((guardado.cats || CATEGORIAS.map((c) => c.id)).filter((id) => CATEGORIAS.some((c) => c.id === id))),
    duracion: acotar('duracion', guardado.duracion),
    cuenta: acotar('cuenta', guardado.cuenta),
    fase: 'menu',
    mazo: [],
    palabra: '',
    puntos: 0,
    pases: 0,
    finTiempo: 0,
    aciertos: [],
    pasadas: []
  };

  let sensorVisto = false;
  let escuchando = false;
  let v = 0;
  let armado = false;
  let bloqueoHasta = 0;
  let relojCuenta = null;
  let relojJuego = null;
  let temporizadorRetro = null;
  let audio = null;
  let wakeLock = null;

  function acotar(clave, valor) {
    const l = LIMITES[clave];
    const n = Number(valor);
    return Number.isFinite(n) ? Math.min(l.max, Math.max(l.min, Math.round(n))) : l.defecto;
  }
  function formatoAjuste(clave) {
    const n = estado[clave];
    return clave === 'cuenta' ? n + ' s' : Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
  }
  function pintarAjustes() {
    for (const clave of Object.keys(LIMITES)) $('#val-' + clave).textContent = formatoAjuste(clave);
  }
  function iniciarAjustes() {
    document.querySelectorAll('[data-ajuste]').forEach((b) => {
      b.addEventListener('click', () => {
        const clave = b.dataset.ajuste;
        estado[clave] = acotar(clave, estado[clave] + Number(b.dataset.d) * LIMITES[clave].paso);
        guardarAjustes();
        pintarAjustes();
      });
    });
    pintarAjustes();
  }

  function leer(clave, defecto) {
    try { return JSON.parse(localStorage.getItem(clave)) ?? defecto; } catch { return defecto; }
  }
  function escribir(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* modo privado */ }
  }
  function guardarAjustes() {
    escribir('frentazo.ajustes', { nivel: estado.nivel, cats: [...estado.cats], duracion: estado.duracion, cuenta: estado.cuenta });
  }

  function barajar(lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function mostrar(id) {
    for (const [nombre, el] of Object.entries(pantallas)) el.classList.toggle('activa', nombre === id);
  }

  /* ---------- Menú ---------- */

  function pintarNiveles() {
    const caja = $('#niveles');
    caja.innerHTML = '';
    for (const [id, n] of Object.entries(NIVELES)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'nivel';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(id === estado.nivel));
      const titulo = document.createElement('b');
      titulo.textContent = n.nombre;
      const detalle = document.createElement('small');
      detalle.textContent = n.detalle;
      b.append(titulo, detalle);
      b.addEventListener('click', () => {
        estado.nivel = id;
        estado.mazo = [];
        guardarAjustes();
        pintarNiveles();
      });
      caja.appendChild(b);
    }
  }

  function pintarCategorias() {
    const caja = $('#categorias');
    caja.innerHTML = '';
    for (const c of CATEGORIAS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = c.nombre;
      b.setAttribute('aria-pressed', String(estado.cats.has(c.id)));
      b.addEventListener('click', () => {
        if (estado.cats.has(c.id)) estado.cats.delete(c.id); else estado.cats.add(c.id);
        estado.mazo = [];
        guardarAjustes();
        pintarCategorias();
        $('#aviso-menu').hidden = true;
      });
      caja.appendChild(b);
    }
  }

  $('#todas').addEventListener('click', () => {
    const todas = estado.cats.size === CATEGORIAS.length;
    estado.cats = todas ? new Set() : new Set(CATEGORIAS.map((c) => c.id));
    estado.mazo = [];
    guardarAjustes();
    pintarCategorias();
  });

  /* ---------- Palabras ---------- */

  function construirMazo() {
    let pool = [];
    for (const c of CATEGORIAS.filter((c) => estado.cats.has(c.id))) {
      if (estado.nivel === 'casual') {
        pool.push(...c.comun);
      } else if (estado.nivel === 'pesadilla') {
        pool.push(...c.dificil);
      } else {
        pool.push(...c.dificil, ...barajar(c.comun).slice(0, Math.ceil(c.comun.length * 0.25)));
      }
    }
    return barajar([...new Set(pool)]);
  }

  function siguientePalabra() {
    if (!estado.mazo.length) {
      estado.mazo = construirMazo();
      // Evita repetir la última palabra al rebarajar.
      if (estado.mazo.length > 1 && estado.mazo[estado.mazo.length - 1] === estado.palabra) estado.mazo.unshift(estado.mazo.pop());
    }
    return estado.mazo.pop();
  }

  function ponerPalabra(texto) {
    const el = $('#palabra');
    const caja = $('#zona-palabra');
    el.textContent = texto;
    let tam = Math.min(window.innerWidth * 0.2, window.innerHeight * 0.4);
    el.style.fontSize = tam + 'px';
    while (tam > 18 && (el.scrollWidth > caja.clientWidth * 0.96 || el.offsetHeight > caja.clientHeight * 0.92)) {
      tam -= 3;
      el.style.fontSize = tam + 'px';
    }
  }

  /* ---------- Sensor ---------- */

  function alOrientar(e) {
    if (e.beta == null || e.gamma == null) return;
    sensorVisto = true;
    const b = e.beta * Math.PI / 180;
    const g = e.gamma * Math.PI / 180;
    const bruto = Math.cos(b) * Math.cos(g);
    v = v * 0.55 + bruto * 0.45;

    if (estado.fase !== 'juego') return;
    if (!armado) {
      if (Math.abs(v) < ZONA_NEUTRA) armado = true;
      return;
    }
    if (performance.now() < bloqueoHasta) return;
    if (v < UMBRAL_ACIERTO) { armado = false; acierto(); }
    else if (v > UMBRAL_PASAR) { armado = false; pasar(); }
  }

  async function activarSensor() {
    const DOE = window.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission === 'function') {
      try { await DOE.requestPermission(); } catch { /* el aviso de "sin sensor" lo cubre */ }
    }
    if (!escuchando) {
      window.addEventListener('deviceorientation', alOrientar);
      escuchando = true;
    }
  }

  /* ---------- Sonido y vibración ---------- */

  function iniciarAudio() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
    } catch { audio = null; }
  }

  function tono(frecuencia, duracion, { tipo = 'sine', volumen = 0.18, retraso = 0 } = {}) {
    if (!audio) return;
    const t0 = audio.currentTime + retraso;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(frecuencia, t0);
    amp.gain.setValueAtTime(volumen, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duracion);
    osc.connect(amp).connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + duracion + 0.02);
  }

  const sonidos = {
    bien() { tono(660, 0.12); tono(990, 0.2, { retraso: 0.1 }); },
    paso() { tono(180, 0.28, { tipo: 'sawtooth', volumen: 0.12 }); },
    tic() { tono(1200, 0.05, { tipo: 'square', volumen: 0.07 }); },
    fin() { tono(520, 0.2); tono(390, 0.2, { retraso: 0.2 }); tono(260, 0.5, { retraso: 0.4 }); },
    cuenta() { tono(800, 0.08, { tipo: 'triangle' }); }
  };

  function vibrar(patron) {
    if (navigator.vibrate) navigator.vibrate(patron);
  }

  /* ---------- Flujo de la partida ---------- */

  async function pedirPantalla() {
    try {
      const raiz = document.documentElement;
      if (raiz.requestFullscreen && !document.fullscreenElement) await raiz.requestFullscreen();
      if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
    } catch { /* iOS y algunos navegadores no lo permiten; el juego sigue igual */ }
    try {
      if (navigator.wakeLock) wakeLock = await navigator.wakeLock.request('screen');
    } catch { /* sin wake lock */ }
  }

  function soltarPantalla() {
    try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch { /* nada */ }
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch { /* nada */ }
    try { if (wakeLock) wakeLock.release(); } catch { /* nada */ }
    wakeLock = null;
  }

  async function iniciar() {
    if (!estado.cats.size) {
      const aviso = $('#aviso-menu');
      aviso.textContent = 'Elige al menos una categoría.';
      aviso.hidden = false;
      return;
    }
    iniciarAudio();
    pedirPantalla();
    await activarSensor();
    cuentaRegresiva();
  }

  function cuentaRegresiva() {
    estado.fase = 'listo';
    sensorVisto = false;
    $('#listo-nivel').textContent = NIVELES[estado.nivel].nombre;
    $('#aviso-sensor').hidden = true;
    mostrar('listo');

    let n = estado.cuenta;
    $('#cuenta').textContent = n;
    sonidos.cuenta();
    clearInterval(relojCuenta);
    relojCuenta = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        clearInterval(relojCuenta);
        empezarRonda();
        return;
      }
      $('#cuenta').textContent = n;
      sonidos.cuenta();
      if (n === estado.cuenta - 2 && !sensorVisto) $('#aviso-sensor').hidden = false;
    }, 1000);
  }

  function empezarRonda() {
    const nivel = NIVELES[estado.nivel];
    estado.fase = 'juego';
    estado.puntos = 0;
    estado.pases = nivel.pases;
    estado.aciertos = [];
    estado.pasadas = [];
    estado.finTiempo = performance.now() + estado.duracion * 1000;
    armado = false;
    bloqueoHasta = 0;

    const juego = pantallas.juego;
    juego.classList.remove('bien', 'paso');
    mostrar('juego');
    pintarHud();
    nuevaPalabra();

    clearInterval(relojJuego);
    relojJuego = setInterval(tick, 100);
    tick();
  }

  function tick() {
    const resta = Math.max(0, estado.finTiempo - performance.now());
    if (resta <= 0) terminar();
  }

  function pintarHud() {
    $('#hud-puntos').textContent = estado.puntos;
    $('#hud-pases').textContent = estado.pases === Infinity ? '' : `Pases: ${estado.pases}`;
  }

  function nuevaPalabra() {
    estado.palabra = siguientePalabra();
    ponerPalabra(estado.palabra);
  }

  function retro(tipo, texto) {
    estado.fase = 'retro';
    const juego = pantallas.juego;
    juego.classList.add(tipo);
    $('#palabra').textContent = texto;
    $('#palabra').style.fontSize = Math.min(window.innerWidth * 0.2, window.innerHeight * 0.4) + 'px';
    pintarHud();
    clearTimeout(temporizadorRetro);
    temporizadorRetro = setTimeout(() => {
      juego.classList.remove('bien', 'paso');
      if (estado.fase !== 'retro') return;
      estado.fase = 'juego';
      armado = false;
      nuevaPalabra();
    }, DURACION_RETRO);
  }

  function acierto() {
    if (estado.fase !== 'juego') return;
    estado.puntos += 1;
    estado.aciertos.push(estado.palabra);
    sonidos.bien();
    vibrar(70);
    retro('bien', '¡Bien!');
  }

  function pasar() {
    if (estado.fase !== 'juego') return;
    const nivel = NIVELES[estado.nivel];
    if (estado.pases <= 0) {
      sonidos.paso();
      vibrar([40, 40, 40]);
      const el = $('#palabra');
      el.classList.remove('sacudida');
      void el.offsetWidth;
      el.classList.add('sacudida');
      bloqueoHasta = performance.now() + 500;
      return;
    }
    estado.pases -= 1;
    if (nivel.restaAlPasar) estado.puntos = Math.max(0, estado.puntos - 1);
    estado.pasadas.push(estado.palabra);
    sonidos.paso();
    vibrar(140);
    retro('paso', 'Paso');
  }

  function terminar() {
    clearInterval(relojJuego);
    clearTimeout(temporizadorRetro);
    pantallas.juego.classList.remove('bien', 'paso');
    estado.fase = 'fin';
    sonidos.fin();
    vibrar([120, 60, 120]);

    const claveMejor = 'frentazo.mejor.' + estado.nivel;
    const anterior = leer(claveMejor, 0);
    const esRecord = estado.puntos > anterior;
    if (esRecord) escribir(claveMejor, estado.puntos);

    $('#fin-puntos').textContent = estado.puntos;
    $('#fin-mejor').textContent = esRecord && estado.puntos > 0
      ? 'Récord nuevo en ' + NIVELES[estado.nivel].nombre
      : `Tu mejor en ${NIVELES[estado.nivel].nombre}: ${Math.max(anterior, estado.puntos)}`;
    llenarLista($('#lista-bien'), estado.aciertos, 'Ninguna');
    llenarLista($('#lista-paso'), estado.pasadas, 'Ninguna');
    mostrar('fin');
  }

  function llenarLista(ul, items, vacio) {
    ul.innerHTML = '';
    if (!items.length) {
      const li = document.createElement('li');
      li.className = 'vacio';
      li.textContent = vacio;
      ul.appendChild(li);
      return;
    }
    for (const t of items) {
      const li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    }
  }

  function volverAlMenu() {
    clearInterval(relojCuenta);
    clearInterval(relojJuego);
    clearTimeout(temporizadorRetro);
    estado.fase = 'menu';
    soltarPantalla();
    mostrar('menu');
  }

  /* ---------- Eventos ---------- */

  $('#jugar').addEventListener('click', iniciar);
  $('#otra').addEventListener('click', () => { iniciarAudio(); pedirPantalla(); cuentaRegresiva(); });
  $('#al-menu').addEventListener('click', volverAlMenu);
  $('#btn-acierto').addEventListener('click', acierto);
  $('#btn-pasar').addEventListener('click', pasar);

  document.addEventListener('keydown', (e) => {
    if (estado.fase !== 'juego') return;
    if (e.key === 'ArrowDown' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); acierto(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); pasar(); }
  });

  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'visible' && estado.fase === 'juego' && navigator.wakeLock) {
      try { wakeLock = await navigator.wakeLock.request('screen'); } catch { /* nada */ }
    }
  });

  window.addEventListener('resize', () => {
    if (estado.fase === 'juego') ponerPalabra(estado.palabra);
  });

  pintarNiveles();
  pintarCategorias();
  iniciarAjustes();
})();
