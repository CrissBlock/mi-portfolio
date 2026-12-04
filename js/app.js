'use strict'

// El cursor personalizado solo se activa si hay un mouse. En celulares y
// tablets, o si este archivo no carga, queda el cursor normal.
const cursor = document.querySelector('#cursor');
const hayMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (cursor && hayMouse) {
    document.addEventListener('mousemove', function (e) {
        document.documentElement.classList.add('cursor-activo');
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
        cursor.classList.toggle('mini', e.target.closest('a, button, input, select, textarea') !== null);
    });

    document.documentElement.addEventListener('mouseleave', function () {
        document.documentElement.classList.remove('cursor-activo');
    });
}

// Formulario de contacto. Con la clave de Web3Forms envía el mensaje sin salir
// de la página. Sin clave, abre la app de correo con el mensaje ya escrito.
const formulario = document.querySelector('#formulario');

if (formulario) {
    const estado = formulario.querySelector('.formulario-estado');
    const boton = formulario.querySelector('button[type="submit"]');

    formulario.addEventListener('submit', async function (e) {
        e.preventDefault();
        const datos = new FormData(formulario);
        if (datos.get('botcheck')) return;

        if (!datos.get('access_key')) {
            const asunto = 'Consulta: ' + datos.get('servicio');
            const cuerpo = datos.get('message') + '\n\n' + datos.get('name') + '\n' + datos.get('email');
            window.location.href = 'mailto:' + formulario.dataset.correo +
                '?subject=' + encodeURIComponent(asunto) +
                '&body=' + encodeURIComponent(cuerpo);
            estado.textContent = 'Se abrió tu app de correo con el mensaje listo para enviar.';
            return;
        }

        boton.disabled = true;
        estado.textContent = 'Enviando…';
        try {
            const respuesta = await fetch(formulario.action, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: datos
            });
            const resultado = await respuesta.json();
            if (!respuesta.ok || !resultado.success) throw new Error(resultado.message);
            formulario.reset();
            estado.textContent = '¡Gracias! Recibí tu mensaje y te respondo a la brevedad.';
        } catch (error) {
            estado.textContent = 'No se pudo enviar. Probá de nuevo o escribime por WhatsApp.';
        } finally {
            boton.disabled = false;
        }
    });
}

// Visor de capturas. Cada enlace con data-galeria abre la imagen en grande;
// los que comparten el mismo nombre forman una galería con anterior/siguiente.
// Sin JS, el enlace abre la imagen sola.
const enlacesGaleria = document.querySelectorAll('a[data-galeria]');

if (enlacesGaleria.length && typeof HTMLDialogElement === 'function') {
    const visor = document.createElement('dialog');
    visor.className = 'visor';
    visor.setAttribute('aria-label', 'Capturas del proyecto');
    visor.innerHTML =
        '<div class="visor-marco">' +
            '<img alt="">' +
            '<p class="visor-texto"><strong></strong><span></span></p>' +
        '</div>' +
        '<button type="button" class="visor-cerrar" aria-label="Cerrar">✕</button>' +
        '<button type="button" class="visor-anterior" aria-label="Captura anterior">‹</button>' +
        '<button type="button" class="visor-siguiente" aria-label="Captura siguiente">›</button>';
    document.body.appendChild(visor);

    const imagen = visor.querySelector('img');
    const titulo = visor.querySelector('.visor-texto strong');
    const contador = visor.querySelector('.visor-texto span');
    let fotos = [];
    let actual = 0;

    function mostrar(i) {
        actual = (i + fotos.length) % fotos.length;
        const foto = fotos[actual];
        imagen.src = foto.href;
        imagen.alt = foto.titulo;
        titulo.textContent = foto.titulo;
        contador.textContent = (actual + 1) + ' / ' + fotos.length;
    }

    enlacesGaleria.forEach(function (enlace) {
        enlace.addEventListener('click', function (e) {
            e.preventDefault();
            // Sin repetir: la portada y una miniatura pueden apuntar a la misma imagen
            const vistos = new Set();
            fotos = [];
            document.querySelectorAll('a[data-galeria="' + enlace.dataset.galeria + '"]').forEach(function (a) {
                if (vistos.has(a.href)) return;
                vistos.add(a.href);
                fotos.push({ href: a.href, titulo: a.dataset.titulo || '' });
            });
            mostrar(fotos.findIndex(function (f) { return f.href === enlace.href; }));
            visor.showModal();
        });
    });

    visor.querySelector('.visor-cerrar').addEventListener('click', function () { visor.close(); });
    visor.querySelector('.visor-anterior').addEventListener('click', function () { mostrar(actual - 1); });
    visor.querySelector('.visor-siguiente').addEventListener('click', function () { mostrar(actual + 1); });
    visor.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') mostrar(actual - 1);
        if (e.key === 'ArrowRight') mostrar(actual + 1);
    });
    // Clic en el fondo oscuro cierra
    visor.addEventListener('click', function (e) {
        if (e.target === visor || e.target.classList.contains('visor-marco')) visor.close();
    });
    visor.addEventListener('close', function () { imagen.removeAttribute('src'); });
}

// Año del pie de página siempre actualizado
const anio = document.querySelector('#anio');
if (anio) anio.textContent = new Date().getFullYear();

// Si la persona pidió menos animaciones, el clip de la tarjeta queda quieto
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('video[autoplay]').forEach(function (v) {
        v.removeAttribute('autoplay');
        v.pause();
    });
}
