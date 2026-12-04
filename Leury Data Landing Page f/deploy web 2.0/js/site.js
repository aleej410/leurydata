/* ============================================================
   Leury Data — comportamiento del sitio
   Cada bloque comprueba que su elemento exista antes de correr,
   asi que el mismo archivo sirve para todas las paginas.
   ============================================================ */
(function (w, d) {
  'use strict';

  d.documentElement.classList.add('js');

  var $  = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino   = w.matchMedia && w.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hayIO  = 'IntersectionObserver' in w;

  function push(o) {
    w.dataLayer = w.dataLayer || [];
    try { w.dataLayer.push(o); } catch (e) {}
  }

  /* ---------- cabecera pegada ---------- */
  (function () {
    var h = $('.site-header');
    if (!h) return;
    var tick = function () { h.classList.toggle('is-stuck', w.scrollY > 8); };
    tick();
    w.addEventListener('scroll', tick, { passive: true });
  })();

  /* ---------- menu de celular ---------- */
  (function () {
    var b = $('.burger'), p = $('.m-panel');
    if (!b || !p) return;
    var abrir = function (v) {
      b.setAttribute('aria-expanded', v ? 'true' : 'false');
      p.classList.toggle('is-open', v);
      d.body.style.overflow = v ? 'hidden' : '';
    };
    b.addEventListener('click', function () {
      abrir(b.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', p).forEach(function (a) { a.addEventListener('click', function () { abrir(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') abrir(false); });
  })();

  /* ---------- aparecer al bajar ---------- */
  (function () {
    var t = $$('.reveal, .stagger');
    if (!t.length) return;
    if (!hayIO || reduce) { t.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    t.forEach(function (e) { io.observe(e); });
  })();

  /* ---------- enlace activo del menu segun la seccion ---------- */
  (function () {
    var enlaces = $$('.nav a[href^="#"]');
    if (!enlaces.length || !hayIO) return;
    var mapa = {};
    enlaces.forEach(function (a) {
      var s = d.getElementById(a.getAttribute('href').slice(1));
      if (s) mapa[s.id] = a;
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          enlaces.forEach(function (a) { a.classList.remove('is-active'); });
          if (mapa[e.target.id]) mapa[e.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(mapa).forEach(function (id) { io.observe(d.getElementById(id)); });
  })();

  /* ---------- semaforo del hero: las filas entran una por una ---------- */
  (function () {
    var filas = $$('.sf-row');
    if (!filas.length) return;
    if (reduce || !hayIO) { filas.forEach(function (f) { f.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      filas.forEach(function (f, i) {
        setTimeout(function () { f.classList.add('in'); }, 260 + i * 220);
      });
    }, { threshold: 0.3 });
    io.observe(filas[0].parentNode);
  })();

  /* ---------- inclinacion del semaforo con el puntero ---------- */
  (function () {
    var card = $('.semaforo'), stage = $('.stage');
    if (!card || !stage || !fino || reduce) return;
    stage.addEventListener('mousemove', function (e) {
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', (-9 + x * 11).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (7 - y * 9).toFixed(2) + 'deg');
    });
    stage.addEventListener('mouseleave', function () {
      card.style.setProperty('--ry', '-9deg');
      card.style.setProperty('--rx', '7deg');
    });
  })();

  /* ============================================================
     TABLERO POR INDUSTRIA
     Es la pieza que el visitante toca. Al cambiar de sector se
     rehacen indicadores, grafica y tabla, con los numeros contando.
     ============================================================ */
  (function () {
    var cont = $('#tablero');
    if (!cont) return;

    var DATOS = {
      marketing: {
        nombre: 'Agencias de Marketing',
        titulo: 'Tablero para Agencias de Marketing',
        bajada: 'Cuentas que parecen rentables dejan de serlo al contar las horas reales. Aquí se ve antes del cierre de mes.',
        kpis: [
          ['Ingresos facturados', 48250, '$', '', '+12.4%', 'up'],
          ['Margen neto', 34.8, '', '%', '+2.1%', 'up'],
          ['Cuentas en riesgo', 2, '', '', 'Revisar hoy', 'warn']
        ],
        grafica: { titulo: 'Horas facturables por semana', unidad: 'hrs / equipo',
                   valores: [62, 74, 58, 81, 69, 88] },
        tabla: {
          cols: ['Cliente', 'Horas', 'Margen', 'Estatus'],
          filas: [
            ['Grupo Vertiz', '182 h', '41%', ['Saludable', 'ok']],
            ['Nova Retail',  '246 h', '12%', ['Desviado', 'mal']],
            ['Casa Lumen',   '134 h', '28%', ['Saludable', 'ok']]
          ]
        }
      },
      inmobiliarias: {
        nombre: 'Agencias Inmobiliarias',
        titulo: 'Tablero para Agencias Inmobiliarias',
        bajada: 'El inventario que no rota cuesta dinero cada mes. Aquí se ve qué propiedad se está enfriando y cuánto lleva parada.',
        kpis: [
          ['Valor en inventario', 182, '$', ' M', '−6.2%', 'down'],
          ['Días promedio en venta', 94, '', '', '+11 días', 'warn'],
          ['Cierres del mes', 7, '', '', '+2 vs. mes previo', 'up']
        ],
        grafica: { titulo: 'Visitas agendadas por semana', unidad: 'visitas',
                   valores: [34, 41, 29, 52, 47, 38] },
        tabla: {
          cols: ['Propiedad', 'Días', 'Visitas', 'Estatus'],
          filas: [
            ['Polanco 214',    '41 d',  '18', ['Activa', 'ok']],
            ['Del Valle 88',   '147 d', '3',  ['Estancada', 'mal']],
            ['Condesa Loft 5', '72 d',  '11', ['Seguimiento', 'med']]
          ]
        }
      },
      juridicos: {
        nombre: 'Despachos Jurídicos',
        titulo: 'Tablero para Despachos Jurídicos',
        bajada: 'Las horas que no se registran no se cobran. Aquí se ve qué asunto consume más de lo pactado y qué factura lleva demasiado abierta.',
        kpis: [
          ['Horas facturables', 1284, '', ' h', '+4.8%', 'up'],
          ['Tasa de recuperación', 71.2, '', '%', '−3.4%', 'down'],
          ['Facturas vencidas', 9, '', '', '$412 K', 'warn']
        ],
        grafica: { titulo: 'Horas registradas por semana', unidad: 'hrs / socio',
                   valores: [48, 55, 61, 44, 58, 66] },
        tabla: {
          cols: ['Asunto', 'Horas', 'Avance', 'Estatus'],
          filas: [
            ['Corporativo M&A',  '214 h', '68%', ['En plazo', 'ok']],
            ['Litigio Serrano',  '389 h', '31%', ['Sobrecosto', 'mal']],
            ['Laboral Grupo TR', '96 h',  '82%', ['En plazo', 'ok']]
          ]
        }
      },
      b2b: {
        nombre: 'Empresas B2B',
        titulo: 'Tablero para Empresas B2B',
        bajada: 'El margen por cliente casi nunca es el que dice la lista de precios. Aquí se ve cuál te deja y cuál te está costando atender.',
        kpis: [
          ['Margen real promedio', 23.4, '', '%', '−4.1 pts', 'down'],
          ['Días de cobro', 47, '', '', '+9 días', 'warn'],
          ['Clientes concentrados', 2, '', '', '61% del ingreso', 'warn']
        ],
        grafica: { titulo: 'Facturación por semana', unidad: 'miles MXN',
                   valores: [410, 368, 455, 392, 487, 441] },
        tabla: {
          cols: ['Cliente', 'Facturación', 'Margen', 'Estatus'],
          filas: [
            ['Industrias Kael', '$1.84 M', '31%', ['Rentable', 'ok']],
            ['Distribuidora GN', '$2.10 M', '8%',  ['Bajo margen', 'mal']],
            ['Servicios Orve',  '$640 K', '26%', ['Rentable', 'ok']]
          ]
        }
      }
    };

    var actual = 'marketing';
    var usado = false;

    var elTit = $('#tabTitulo'), elBaj = $('#tabBajada');
    var elKpis = $('#tabKpis'), elGraf = $('#tabGrafica'), elTabla = $('#tabTabla');

    function esc(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    /* cuenta de 0 al valor, respetando decimales */
    function contar(el, destino, pre, post) {
      if (reduce) { el.textContent = pre + fmt(destino) + post; return; }
      var ini = performance.now(), dur = 850;
      function paso(t) {
        var k = Math.min(1, (t - ini) / dur);
        var e = 1 - Math.pow(1 - k, 3);
        el.textContent = pre + fmt(destino * e) + post;
        if (k < 1) requestAnimationFrame(paso);
      }
      requestAnimationFrame(paso);
    }
    function fmt(n) {
      if (Math.abs(n) >= 1000) return Math.round(n).toLocaleString('es-MX');
      return (n % 1 === 0) ? String(Math.round(n)) : n.toFixed(1);
    }

    function pintar(animar) {
      var dd = DATOS[actual];
      elTit.textContent = dd.titulo;
      elBaj.textContent = dd.bajada;

      /* indicadores */
      elKpis.innerHTML = dd.kpis.map(function (k) {
        return '<div class="kpi"><u>' + esc(k[0]) + '</u>' +
               '<b data-n="' + k[1] + '" data-pre="' + esc(k[2]) + '" data-post="' + esc(k[3]) + '">0</b>' +
               '<span class="' + k[5] + '">' + esc(k[4]) + '</span></div>';
      }).join('');
      $$('b[data-n]', elKpis).forEach(function (b) {
        var n = parseFloat(b.getAttribute('data-n'));
        if (animar) contar(b, n, b.getAttribute('data-pre'), b.getAttribute('data-post'));
        else b.textContent = b.getAttribute('data-pre') + fmt(n) + b.getAttribute('data-post');
      });

      /* grafica */
      var g = dd.grafica, max = Math.max.apply(null, g.valores);
      elGraf.innerHTML =
        '<div class="chart-top"><u>' + esc(g.titulo) + '</u><span>' + esc(g.unidad) + '</span></div>' +
        '<div class="bars">' + g.valores.map(function (v, i) {
          return '<div class="bar"><i style="--h:' + (animar ? '6%' : Math.round(v / max * 100) + '%') +
                 '"></i><u>S' + (i + 1) + '</u></div>';
        }).join('') + '</div>';
      if (animar) {
        var barras = $$('.bar i', elGraf);
        requestAnimationFrame(function () {
          barras.forEach(function (b, i) {
            setTimeout(function () {
              b.style.setProperty('--h', Math.round(g.valores[i] / max * 100) + '%');
            }, i * 70);
          });
        });
      }

      /* tabla */
      var t = dd.tabla;
      elTabla.innerHTML = '<table><thead><tr>' +
        t.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        t.filas.map(function (f) {
          return '<tr>' + f.map(function (c, i) {
            if (Array.isArray(c)) return '<td><span class="pill ' + c[1] + '">' + esc(c[0]) + '</span></td>';
            return '<td' + (i ? ' class="num"' : '') + '>' + esc(c) + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table>' +
        '<div class="tabla-pie"><span>Últimos 30 días</span><span>Datos ilustrativos</span></div>';
    }

    /* primera pintada: con animacion cuando el tablero entra en pantalla */
    pintar(false);
    if (hayIO && !reduce) {
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        pintar(true);
      }, { threshold: 0.25 });
      io.observe(cont);
    }

    var tabs = $('#tabPestanas');
    if (tabs) tabs.addEventListener('click', function (e) {
      var b = e.target.closest('.ind-tab');
      if (!b) return;
      var k = b.getAttribute('data-ind');
      if (!DATOS[k] || k === actual) return;
      actual = k;
      $$('.ind-tab', tabs).forEach(function (x) {
        x.setAttribute('aria-selected', x.getAttribute('data-ind') === k ? 'true' : 'false');
      });
      pintar(true);
      if (!usado) {
        usado = true;
        push({ event: 'sim_used', sim_type: 'tablero_industria', page_path: w.location.pathname });
      }
      push({ event: 'demo_interaction', demo_industry: k, page_path: w.location.pathname });
    });

    /* lo que el visitante miro viaja con el formulario */
    w.LD_EXTRA = function () {
      return usado ? 'Exploró el tablero. Último sector visto: ' + DATOS[actual].nombre + '.' : '';
    };
  })();

  /* ---------- formulario de diagnostico ---------- */
  (function () {
    var f = $('#formDiag');
    if (!f) return;
    var msg = $('#formMsg'), btn = f.querySelector('button[type="submit"]');
    var ENDPOINT = '';                       // cuando exista backend propio, va aqui
    var RESPALDO = 'https://formsubmit.co/ajax/alejandroeard410@gmail.com';
    var disparado = false;

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (f.querySelector('.hp').value) return;        // trampa para bots

      var datos = {};
      new FormData(f).forEach(function (v, k) { if (k !== 'sitio_web') datos[k] = v; });
      datos.pagina = d.title;
      datos.origen = w.location.pathname;
      if (typeof w.LD_EXTRA === 'function' && w.LD_EXTRA()) datos.contexto = w.LD_EXTRA();

      btn.disabled = true;
      var textoPrev = btn.textContent;
      btn.textContent = 'Enviando...';
      msg.className = 'form-msg';

      function ok() {
        if (!disparado) {
          disparado = true;
          push({ event: 'SUBMIT_LEAD_FORM', event_label: 'Leury Data · Diagnóstico', page_path: w.location.pathname });
        }
        msg.className = 'form-msg ok';
        msg.textContent = 'Recibido. Te escribimos en menos de 24 horas hábiles para agendar la sesión.';
        f.reset();
        btn.disabled = false;
        btn.textContent = textoPrev;
      }
      function falla() {
        msg.className = 'form-msg err';
        msg.innerHTML = 'No se pudo enviar. Escríbenos directo a ' +
          '<a href="mailto:alejandroeard410@gmail.com" style="color:inherit;text-decoration:underline">alejandroeard410@gmail.com</a>.';
        btn.disabled = false;
        btn.textContent = textoPrev;
      }

      var destino = ENDPOINT || RESPALDO;
      var ctrl = new AbortController();
      var corte = setTimeout(function () { ctrl.abort(); }, 8000);

      fetch(destino, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(datos),
        signal: ctrl.signal
      }).then(function (r) {
        clearTimeout(corte);
        if (r.ok) ok(); else falla();
      }).catch(function () {
        clearTimeout(corte);
        falla();
      });
    });
  })();

})(window, document);
