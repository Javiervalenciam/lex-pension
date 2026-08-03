import { animate, stagger, svg as animeSvg, createSpring } from "animejs";
import * as opentype from "opentype.js";

/* =============================================================
   Lex & Pension — interacciones
   Anime.js + Opentype.js, con Leaflet para el mapa de contacto.
   Los tokens visuales de los botones vienen de Open Props (CSS).
   ============================================================= */
(function () {
  "use strict";

  var CONFIG = {
    whatsapp: "573001234567",
    correo: "contacto@lexypension.co",
    cucuta: { lat: 7.89391, lng: -72.50782, zoom: 15 }
  };
  window.LEX_CONFIG = CONFIG;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function prepararBotones() {
    $$("a.btn, button.btn").forEach(function (button) {
      if (button.dataset.buttonReady === "true") return;

      var label = document.createElement("span");
      label.className = "btn__label";
      while (button.firstChild) label.appendChild(button.firstChild);
      button.appendChild(label);

      if (button.tagName === "A") {
        var action = document.createElement("span");
        action.className = "btn__action";
        action.setAttribute("aria-hidden", "true");
        action.innerHTML = button.target === "_blank"
          ? '<svg viewBox="0 0 18 18"><path d="M5 13 13 5M7 5h6v6"/></svg>'
          : '<svg viewBox="0 0 18 18"><path d="M3.5 9h10M10 5.5 13.5 9 10 12.5"/></svg>';
        button.appendChild(action);
      }

      button.dataset.buttonReady = "true";
    });
  }

  /* Microinteraccion unica y contenida: un desplazamiento de 2px y una
     compresion al pulsar que se recupera con un muelle de anime.js. */
  function buttonMotion() {
    if (reduce) return;
    var buttons = $$(".btn");
    if (!buttons.length) return;

    var muelle = createSpring({ stiffness: 190, damping: 16 });

    buttons.forEach(function (button) {
      var action = $(".btn__action", button);

      function levantar() {
        animate(button, { y: -2, scale: 1, duration: 260, ease: "out(3)" });
        if (action) animate(action, { x: 3, duration: 300, ease: "out(3)" });
      }

      button.addEventListener("pointerenter", levantar);

      button.addEventListener("pointerleave", function () {
        animate(button, { y: 0, scale: 1, duration: 380, ease: "out(4)" });
        if (action) animate(action, { x: 0, duration: 380, ease: "out(4)" });
      });

      button.addEventListener("pointerdown", function () {
        animate(button, { y: 0, scale: 0.97, duration: 120, ease: "out(2)" });
      });

      button.addEventListener("pointerup", function () {
        animate(button, { y: -2, scale: 1, ease: muelle });
        if (action) animate(action, { x: 3, duration: 300, ease: "out(3)" });
      });
    });
  }

  /* ---------- 1. Menu lateral izquierdo ---------- */
  function menuLateral() {
    var lateral = $("#menu-lateral");
    var velo = $("#velo");
    var botones = $$("[data-abrir-menu]");
    if (!lateral || !velo) return;
    var ultimoFoco = null;

    function abrir() {
      ultimoFoco = document.activeElement;
      lateral.classList.add("esta-abierto");
      velo.classList.add("esta-activo");
      lateral.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      botones.forEach(function (b) { b.setAttribute("aria-expanded", "true"); });
      var primero = lateral.querySelector("a, button");
      if (primero) primero.focus();
    }
    function cerrarMenu() {
      lateral.classList.remove("esta-abierto");
      velo.classList.remove("esta-activo");
      lateral.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      botones.forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
      if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
    }

    botones.forEach(function (b) {
      b.addEventListener("click", function () {
        if (lateral.classList.contains("esta-abierto")) { cerrarMenu(); } else { abrir(); }
      });
    });
    $$("[data-cerrar-menu]").forEach(function (b) { b.addEventListener("click", cerrarMenu); });
    velo.addEventListener("click", cerrarMenu);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lateral.classList.contains("esta-abierto")) cerrarMenu();
    });

    $$("[data-submenu]", lateral).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var panel = document.getElementById(btn.getAttribute("aria-controls"));
        var abierto = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!abierto));
        if (panel) panel.classList.toggle("esta-abierto", !abierto);
      });
    });

    $$('a[href*="#"]', lateral).forEach(function (a) { a.addEventListener("click", cerrarMenu); });
  }

  /* ---------- 2. Barra fija y barra de progreso ---------- */
  function scrollUI() {
    var barra = $(".barra");
    var progreso = $(".progreso");
    function actualizar() {
      var y = window.scrollY || document.documentElement.scrollTop;
      if (barra) barra.classList.toggle("esta-fija", y > 16);
      if (progreso) {
        var alto = document.documentElement.scrollHeight - window.innerHeight;
        progreso.style.transform = "scaleX(" + (alto > 0 ? Math.min(y / alto, 1) : 0) + ")";
      }
      paralaje();
    }
    var esperando = false;
    window.addEventListener("scroll", function () {
      if (esperando) return;
      esperando = true;
      window.requestAnimationFrame(function () { actualizar(); esperando = false; });
    }, { passive: true });
    window.addEventListener("resize", actualizar);
    actualizar();
  }

  /* ---------- 3. Paralaje con el scroll ---------- */
  var elementosParalaje = [];
  function paralaje() {
    if (reduce) return;
    elementosParalaje.forEach(function (el) {
      var caja = el.getBoundingClientRect();
      var centro = caja.top + caja.height / 2 - window.innerHeight / 2;
      var factor = parseFloat(el.dataset.parallax) || 0.06;
      el.style.transform = "translate3d(0," + (-centro * factor).toFixed(2) + "px,0)";
    });
  }

  /* ---------- 4. Revelado al entrar en pantalla ---------- */
  function revelados() {
    var items = $$(".revelar");
    if (!("IntersectionObserver" in window) || reduce) {
      items.forEach(function (el) { el.classList.add("esta-visible"); });
      return;
    }
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("esta-visible"); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { obs.observe(el); });
  }

  /* ---------- 5. Contadores ---------- */
  function contadores() {
    var nodos = $$("[data-contador]");
    if (!nodos.length) return;
    function animar(el) {
      var fin = parseFloat(el.dataset.contador);
      var sufijo = el.dataset.sufijo || "";
      var dur = reduce ? 0 : 1400;
      var t0 = performance.now();
      function paso(t) {
        var p = dur === 0 ? 1 : Math.min((t - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(fin * eased) + sufijo;
        if (p < 1) requestAnimationFrame(paso);
      }
      requestAnimationFrame(paso);
    }
    if (!("IntersectionObserver" in window)) { nodos.forEach(animar); return; }
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { animar(e.target); obs.unobserve(e.target); } });
    }, { threshold: 0.5 });
    nodos.forEach(function (el) { obs.observe(el); });
  }

  /* ---------- 6. Puntero: brillo, iman e inclinacion ---------- */
  function punteroInteractivo() {
    if (reduce || window.matchMedia("(hover: none)").matches) return;

    $$(".tarjeta, .btn").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
        el.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
      });
    });

    $$("[data-inclinar]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        var dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        el.style.transform = "perspective(900px) rotateY(" + dx * 3.5 + "deg) rotateX(" + -dy * 3.5 + "deg)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* ---------- 7. Acordeon ---------- */
  function acordeon() {
    $$(".acordeon__btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var panel = document.getElementById(btn.getAttribute("aria-controls"));
        var abierto = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!abierto));
        if (panel) panel.style.maxHeight = abierto ? "0px" : panel.scrollHeight + "px";
      });
    });
  }

  /* ---------- 8. Pestanas ---------- */
  function pestanas() {
    $$("[data-pestanas]").forEach(function (grupo) {
      var botones = $$("[role='tab']", grupo);
      var cambio = 0;

      function activar(btn) {
        if (btn.getAttribute("aria-selected") === "true") return;
        cambio += 1;
        var turno = cambio;
        var anterior = botones.find(function (b) {
          return b.getAttribute("aria-selected") === "true";
        });
        var panelAnterior = anterior
          ? document.getElementById(anterior.getAttribute("aria-controls"))
          : null;
        var panelNuevo = document.getElementById(btn.getAttribute("aria-controls"));
        if (!panelNuevo) return;

        botones.forEach(function (b) {
          var activo = b === btn;
          b.setAttribute("aria-selected", String(activo));
          b.tabIndex = activo ? 0 : -1;
        });

        function mostrarNuevo() {
          if (turno !== cambio) return;
          panelNuevo.hidden = false;
          $$(".revelar", panelNuevo).forEach(function (el) {
            el.classList.add("esta-visible");
          });
          if (reduce) return;
          var tarjetas = $$(".tarjeta", panelNuevo);
          if (tarjetas.length) {
            animate(panelNuevo, {
              opacity: [0, 1],
              duration: 430,
              ease: "out(4)"
            });
            animate(tarjetas, {
              opacity: [0, 1],
              translateY: [30, 0],
              duration: 550,
              delay: stagger(100),
              ease: "out(4)",
              onComplete: function () {
                tarjetas.forEach(function (t) {
                  t.style.removeProperty("opacity");
                  t.style.removeProperty("transform");
                });
              }
            });
          } else {
            animate(panelNuevo, {
              opacity: [0, 1],
              y: [14, 0],
              duration: 430,
              ease: "out(4)"
            });
          }
        }

        if (panelAnterior && !reduce) {
          animate(panelAnterior, {
            opacity: [1, 0],
            y: [0, -8],
            duration: 170,
            ease: "in(2)",
            onComplete: function () {
              panelAnterior.hidden = true;
              panelAnterior.style.removeProperty("opacity");
              panelAnterior.style.removeProperty("transform");
              mostrarNuevo();
            }
          });
        } else {
          if (panelAnterior) panelAnterior.hidden = true;
          mostrarNuevo();
        }
      }

      botones.forEach(function (btn) {
        btn.tabIndex = btn.getAttribute("aria-selected") === "true" ? 0 : -1;
        btn.addEventListener("click", function () { activar(btn); });
        btn.addEventListener("keydown", function (event) {
          var delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
          if (!delta) return;
          event.preventDefault();
          var siguiente = botones[(botones.indexOf(btn) + delta + botones.length) % botones.length];
          siguiente.focus();
          activar(siguiente);
        });
      });
    });
  }

  /* ---------- 9. Formularios: WhatsApp y correo ---------- */
  function formularios() {
    $$("form[data-formulario]").forEach(function (form) {
      var aviso = $(".aviso-envio", form);

      function validar() {
        var ok = true;
        $$("[required]", form).forEach(function (campo) {
          var err = campo.parentElement.querySelector(".error");
          var vacio = !campo.value.trim();
          var correoMal = campo.type === "email" && campo.value && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(campo.value);
          if (vacio || correoMal) {
            ok = false;
            campo.setAttribute("aria-invalid", "true");
            if (err) err.textContent = vacio ? "Este campo es obligatorio." : "Escribe un correo valido.";
          } else {
            campo.removeAttribute("aria-invalid");
            if (err) err.textContent = "";
          }
        });
        return ok;
      }

      function mensaje() {
        var d = {};
        $$("input, select, textarea", form).forEach(function (c) {
          if (c.name) d[c.name] = c.value.trim();
        });
        return "Hola, escribo desde el sitio web de Lex & Pension.\n\n" +
          "Nombre: " + (d.nombre || "") + "\n" +
          "Correo: " + (d.correo || "") + "\n" +
          "Telefono: " + (d.telefono || "") + "\n" +
          "Ciudad: " + (d.ciudad || "") + "\n" +
          "Tema: " + (d.area || "") + "\n" +
          "Caso: " + (d.mensaje || "");
      }

      $$("[data-canal]", form).forEach(function (b) {
        b.addEventListener("click", function () { form.dataset.canal = b.dataset.canal; });
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!validar()) return;
        var canal = form.dataset.canal || "whatsapp";
        var texto = mensaje();
        if (canal === "correo") {
          window.location.href = "mailto:" + CONFIG.correo +
            "?subject=" + encodeURIComponent("Consulta web - asesoria legal y pensional") +
            "&body=" + encodeURIComponent(texto);
        } else {
          window.open("https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
        }
        if (aviso) {
          aviso.textContent = canal === "correo"
            ? "Abrimos tu gestor de correo con la consulta lista para enviar."
            : "Abrimos WhatsApp con tu consulta lista para enviar.";
          aviso.classList.add("esta-visible");
        }
      });
    });

    $$("[data-wa]").forEach(function (a) {
      var t = a.dataset.wa || "Hola, quiero agendar una valoracion de mi caso.";
      a.href = "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(t);
    });
    $$("[data-mail]").forEach(function (a) {
      a.href = "mailto:" + CONFIG.correo + "?subject=" + encodeURIComponent(a.dataset.mail || "Consulta legal / pensional");
    });
  }

  /* ---------- 10. Mapa de Cucuta (Leaflet) ---------- */
  function mapa() {
    var cont = document.getElementById("mapa");
    if (!cont || typeof window.L === "undefined") return;
    try {
      var host = "https://" + "tile.openstreetmap.org";
      var plantilla = host + "/" + "{z}" + "/" + "{x}" + "/" + "{y}.png";
      var m = window.L.map(cont, { scrollWheelZoom: false })
        .setView([CONFIG.cucuta.lat, CONFIG.cucuta.lng], CONFIG.cucuta.zoom);
      window.L.tileLayer(plantilla, {
        maxZoom: 19,
        attribution: "&copy; colaboradores de OpenStreetMap"
      }).addTo(m);
      window.L.marker([CONFIG.cucuta.lat, CONFIG.cucuta.lng])
        .addTo(m)
        .bindPopup("<strong>Lex &amp; Pension</strong><br>Av. 0 # 12-40, Centro<br>Cucuta, Norte de Santander")
        .openPopup();
      cont.parentElement.classList.add("esta-cargado");
    } catch (err) { /* se conserva el respaldo visual */ }
  }

  /* ---------- 11. Transicion entre paginas ---------- */
  function transicionPaginas() {
    if (reduce) return;
    var cortina = document.createElement("div");
    cortina.className = "transicion-pagina";
    cortina.setAttribute("aria-hidden", "true");
    cortina.innerHTML = '<span class="transicion-pagina__marca">Lex <i>&amp;</i> Pension</span>';
    document.body.appendChild(cortina);
    var navegando = false;

    animate(cortina, {
      x: ["0%", "101%"],
      duration: 760,
      ease: "inOutExpo",
      onComplete: function () {
        cortina.style.visibility = "hidden";
      }
    });

    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a[href]") : null;
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (navegando || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey ||
          e.shiftKey || e.altKey || !href || href.charAt(0) === "#" || a.target === "_blank" ||
          a.hasAttribute("download") || href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0) return;

      var destino;
      try { destino = new URL(a.href, window.location.href); } catch (error) { return; }
      if (destino.origin !== window.location.origin) return;

      e.preventDefault();
      navegando = true;
      cortina.style.visibility = "visible";
      animate(cortina, {
        x: ["-101%", "0%"],
        duration: 580,
        ease: "inOutExpo",
        onComplete: function () {
          window.location.assign(destino.href);
        }
      });
    });

    window.addEventListener("pageshow", function (event) {
      if (!event.persisted) return;
      navegando = false;
      cortina.style.visibility = "hidden";
      cortina.style.transform = "translateX(101%)";
    });
  }

  /* ---------- 12. Componente Signature (Lex & Pension - Opentype.js + Anime.js) ----------
     El trazo se dibuja con la API oficial de anime.js: svg.createDrawable()
     devuelve un proxy por glifo con la propiedad `draw`, y animate() la
     interpola de "0 0" a "0 1". Cada firma dura exactamente 1.8 s de
     principio a fin y se vuelve a dibujar cada vez que reaparece en pantalla,
     en cualquiera de las paginas y zonas donde este colocada. */
  var DURACION_FIRMA = 1800;
  var loadedSignatureFont = null;

  function loadOpentypeFont(cb) {
    if (loadedSignatureFont) return cb(null, loadedSignatureFont);
    if (typeof opentype === "undefined") return cb("Opentype missing", null);

    var fontPaths = ["assets/fonts/LastoriaBoldRegular.otf"];

    function tryNext(idx) {
      if (idx >= fontPaths.length) return cb("Font not found", null);
      var path = fontPaths[idx];
      fetch(path)
        .then(function (res) {
          if (!res.ok) throw new Error("not ok");
          return res.arrayBuffer();
        })
        .then(function (buffer) {
          try {
            var font = opentype.parse(buffer);
            loadedSignatureFont = font;
            return cb(null, font);
          } catch (e) {
            console.error("Opentype parse error on " + path + ":", e);
            tryNext(idx + 1);
          }
        })
        .catch(function (e) {
          console.error("Fetch error on " + path + ":", e);
          tryNext(idx + 1);
        });
    }

    tryNext(0);
  }

  /* Reparte la duracion total entre los glifos: cada uno tarda `solape`
     veces el paso del stagger, de modo que el ultimo termina justo en
     DURACION_FIRMA sin importar cuantas letras tenga la firma. */
  function ritmoFirma(total, glifos) {
    if (glifos <= 1) return { duracion: total, paso: 0 };
    var solape = 1.4;
    var paso = total / (glifos - 1 + solape);
    return { duracion: paso * solape, paso: paso };
  }

  function construirFirmaSvg(el, font) {
    var texto = el.dataset.signature || "Lex & Pension";
    var cuerpo = parseInt(el.dataset.fontsize, 10) || 32;
    var color = el.dataset.color || "currentColor";
    var ns = "http://www.w3.org/2000/svg";
    var maskId = "sig-mask-" + Math.random().toString(36).substring(2, 9);

    if (!font) {
      /* Respaldo visible: si la fuente no carga, se muestra el texto relleno
         y se anima con un fundido de la misma duracion. */
      var ancho = Math.max(texto.length * cuerpo * 0.85 + 30, 200);
      var alto = cuerpo * 2.2 + 20;
      var lienzo = document.createElementNS(ns, "svg");
      lienzo.setAttribute("viewBox", "0 0 " + ancho + " " + alto);
      lienzo.setAttribute("class", "signature-svg");
      var nodoTexto = document.createElementNS(ns, "text");
      nodoTexto.setAttribute("x", "10");
      nodoTexto.setAttribute("y", (alto / 2 + 5).toString());
      nodoTexto.setAttribute("class", "signature-text-node");
      nodoTexto.style.fontSize = cuerpo + "px";
      nodoTexto.style.setProperty("--sig-stroke", color);
      nodoTexto.textContent = texto;
      lienzo.appendChild(nodoTexto);
      el.innerHTML = "";
      el.appendChild(lienzo);
      return { el: el, drawables: [], respaldo: nodoTexto, animacion: null, armada: true };
    }

    /* Metricas reales de la fuente para colocar la linea base. */
    var escala = cuerpo / font.unitsPerEm;
    var ascendente = Math.abs(font.ascender || font.tables.os2.sTypoAscender || 800) * escala;
    var linea = ascendente + cuerpo * 0.35;

    /* Los espacios generan trazados vacios: se descartan para que el ritmo
       del stagger no tenga huecos muertos. */
    var glifos = font.getPaths(texto, 0, linea, cuerpo).filter(function (p) {
      return p.commands && p.commands.length > 1;
    });
    var trazos = glifos.map(function (p) { return p.toPathData(3); });

    /* La caja se calcula con el contorno real de los glifos, no con el ancho
       de avance: en una fuente manuscrita los rasgos se salen bastante del
       avance y la firma terminaba pisando el menu y las tarjetas vecinas. */
    var caja = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity };
    glifos.forEach(function (p) {
      var b = p.getBoundingBox();
      if (!isFinite(b.x1) || !isFinite(b.y1)) return;
      caja.x1 = Math.min(caja.x1, b.x1);
      caja.y1 = Math.min(caja.y1, b.y1);
      caja.x2 = Math.max(caja.x2, b.x2);
      caja.y2 = Math.max(caja.y2, b.y2);
    });
    if (!isFinite(caja.x1)) {
      caja = { x1: 0, y1: 0, x2: font.getAdvanceWidth(texto, cuerpo), y2: cuerpo };
    }

    var respiro = Math.max(2, cuerpo * 0.14);
    var vbX = caja.x1 - respiro;
    var vbY = caja.y1 - respiro;
    var ancho2 = Math.ceil(caja.x2 - caja.x1 + respiro * 2);
    var alto2 = Math.ceil(caja.y2 - caja.y1 + respiro * 2);

    var lienzo2 = document.createElementNS(ns, "svg");
    lienzo2.setAttribute("viewBox", vbX.toFixed(2) + " " + vbY.toFixed(2) + " " + ancho2 + " " + alto2);
    lienzo2.setAttribute("class", "signature-svg");
    lienzo2.style.width = ancho2 + "px";
    lienzo2.style.maxWidth = "100%";
    lienzo2.style.height = "auto";
    lienzo2.style.overflow = "visible";

    var defs = document.createElementNS(ns, "defs");
    var mask = document.createElementNS(ns, "mask");
    mask.setAttribute("id", maskId);
    mask.setAttribute("maskUnits", "userSpaceOnUse");
    /* Region explicita: con el viewBox desplazado, el -10%/120% por defecto
       podria recortar los rasgos que salen por la izquierda. */
    mask.setAttribute("x", (vbX - respiro).toFixed(2));
    mask.setAttribute("y", (vbY - respiro).toFixed(2));
    mask.setAttribute("width", (ancho2 + respiro * 2).toFixed(2));
    mask.setAttribute("height", (alto2 + respiro * 2).toFixed(2));

    var mascaras = trazos.map(function (d) {
      var trazo = document.createElementNS(ns, "path");
      trazo.setAttribute("d", d);
      trazo.setAttribute("stroke", "white");
      trazo.setAttribute("stroke-width", (cuerpo * 1.2).toString());
      trazo.setAttribute("fill", "none");
      trazo.setAttribute("stroke-linecap", "round");
      trazo.setAttribute("stroke-linejoin", "round");
      trazo.setAttribute("class", "signature-mask-stroke");
      mask.appendChild(trazo);
      return trazo;
    });

    defs.appendChild(mask);
    lienzo2.appendChild(defs);

    var grupo = document.createElementNS(ns, "g");
    grupo.setAttribute("mask", "url(#" + maskId + ")");
    trazos.forEach(function (d) {
      var relleno = document.createElementNS(ns, "path");
      relleno.setAttribute("d", d);
      relleno.setAttribute("fill", color);
      grupo.appendChild(relleno);
    });

    lienzo2.appendChild(grupo);
    el.innerHTML = "";
    el.appendChild(lienzo2);

    /* API de anime.js: cada trazado pasa a ser un objeto con propiedad `draw`.
       Se crean una sola vez y se reutilizan en cada repeticion. */
    var drawables = animeSvg.createDrawable(mascaras);
    var total = Math.max(600, Math.min((parseFloat(el.dataset.duration) || 1.8) * 1000, 4000));
    var ritmo = ritmoFirma(total, drawables.length);

    return {
      el: el,
      drawables: drawables,
      respaldo: null,
      duracion: ritmo.duracion,
      paso: ritmo.paso,
      animacion: null,
      armada: true
    };
  }

  function reiniciarFirma(entrada) {
    if (entrada.animacion) { entrada.animacion.cancel(); entrada.animacion = null; }
    entrada.drawables.forEach(function (d) { d.setAttribute("draw", "0 0"); });
    if (entrada.respaldo) entrada.respaldo.style.opacity = "0";
    entrada.el.classList.remove("signature--drawing", "signature--complete");
  }

  function completarFirma(entrada) {
    if (entrada.animacion) { entrada.animacion.cancel(); entrada.animacion = null; }
    entrada.drawables.forEach(function (d) { d.setAttribute("draw", "0 1"); });
    if (entrada.respaldo) entrada.respaldo.style.opacity = "1";
    entrada.el.classList.remove("signature--drawing");
    entrada.el.classList.add("signature--complete");
  }

  function dibujarFirma(entrada) {
    if (entrada.animacion) { entrada.animacion.cancel(); entrada.animacion = null; }
    entrada.el.classList.remove("signature--complete");
    entrada.el.classList.add("signature--drawing");

    function alTerminar() {
      entrada.el.classList.remove("signature--drawing");
      entrada.el.classList.add("signature--complete");
      entrada.animacion = null;
    }

    if (entrada.respaldo) {
      entrada.respaldo.style.opacity = "0";
      entrada.animacion = animate(entrada.respaldo, {
        opacity: [0, 1],
        duration: DURACION_FIRMA,
        ease: "out(3)",
        onComplete: alTerminar
      });
      return;
    }

    if (!entrada.drawables.length) return;
    entrada.drawables.forEach(function (d) { d.setAttribute("draw", "0 0"); });

    entrada.animacion = animate(entrada.drawables, {
      draw: ["0 0", "0 1"],
      duration: entrada.duracion,
      delay: stagger(entrada.paso),
      ease: "linear",
      onComplete: alTerminar
    });
  }

  function initSignatureComponents() {
    var contenedores = $$("[data-signature], .signature-badge");
    if (contenedores.length === 0) return;

    loadOpentypeFont(function (err, font) {
      var registro = new Map();

      contenedores.forEach(function (el) {
        if (el.dataset.initialized === "true" && el.children.length > 0) return;
        el.dataset.initialized = "true";
        var entrada = construirFirmaSvg(el, font);
        registro.set(el, entrada);
        reiniciarFirma(entrada);
      });

      var entradas = Array.from(registro.values());
      if (!entradas.length) return;

      if (!("IntersectionObserver" in window) || reduce) {
        entradas.forEach(completarFirma);
        return;
      }

      /* Se dibuja al entrar (>=15% visible) y se rearma solo cuando el badge
         sale por completo de la ventana, para que no parpadee mientras
         todavia se ve una parte. */
      var observador = new IntersectionObserver(function (eventos) {
        eventos.forEach(function (evento) {
          var entrada = registro.get(evento.target);
          if (!entrada) return;
          if (evento.isIntersecting && evento.intersectionRatio >= 0.15) {
            if (entrada.armada) {
              entrada.armada = false;
              dibujarFirma(entrada);
            }
          } else if (evento.intersectionRatio === 0) {
            entrada.armada = true;
            reiniciarFirma(entrada);
          }
        });
      }, { threshold: [0, 0.15, 0.6] });

      entradas.forEach(function (entrada) { observador.observe(entrada.el); });

      /* Las firmas de la barra fija nunca salen de la ventana, asi que se
         repiten al volver al inicio de la pagina. */
      var enBarra = entradas.filter(function (entrada) {
        return entrada.el.dataset.signatureRepeat === "top";
      });
      if (enBarra.length) {
        var lejos = false;
        window.addEventListener("scroll", function () {
          var y = window.scrollY || document.documentElement.scrollTop;
          if (y > 420) { lejos = true; return; }
          if (y < 12 && lejos) {
            lejos = false;
            enBarra.forEach(dibujarFirma);
          }
        }, { passive: true });
      }
    });
  }

  function iniciar() {
    prepararBotones();
    elementosParalaje = $$("[data-parallax]");
    $$("[data-anio]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
    menuLateral();
    scrollUI();
    revelados();
    contadores();
    punteroInteractivo();
    buttonMotion();
    acordeon();
    pestanas();
    formularios();
    transicionPaginas();
    initSignatureComponents();
    setTimeout(mapa, 350);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
