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

// Año del pie de página siempre actualizado
const anio = document.querySelector('#anio');
if (anio) anio.textContent = new Date().getFullYear();
