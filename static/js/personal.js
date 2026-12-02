document.addEventListener('DOMContentLoaded', () => {
    const modulo = document.querySelector('.personal-modulo');
    if (!modulo) return;

    const tipo = modulo.dataset.tipo;
    const plural = tipo === 'vendedor' ? 'vendedores' : 'mecanicos';
    const singular = tipo === 'vendedor' ? 'vendedor' : 'mecanico';
    const form = document.getElementById('formPersonal');
    const mensaje = document.getElementById('mensajePersonal');
    const campoId = document.getElementById('idPersonal');
    const campoContrasena = document.getElementById('contrasenaPersonal');
    const grupoContrasena = document.getElementById('grupoContrasena');

    const campo = (id) => document.getElementById(id);
    const mostrarMensaje = (texto, error = false) => {
        mensaje.textContent = texto;
        mensaje.style.color = error ? '#b42318' : '#218653';
    };

    function limpiarFormulario() {
        form.reset();
        campoId.value = '';
        campoContrasena.required = true;
        grupoContrasena.style.display = '';
        document.getElementById('tituloModalPersonal').textContent = `Registrar ${singular}`;
    }

    document.querySelector('[onclick*="abrirModal"]')?.addEventListener('click', limpiarFormulario);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const id = campoId.value;
        const ruta = id ? `/personal/${plural}/${id}/actualizar` : `/personal/${plural}/registrar`;
        try {
            const respuesta = await fetch(ruta, { method: 'POST', body: new FormData(form) });
            const resultado = await respuesta.json();
            if (!respuesta.ok || !resultado.exito) throw new Error(resultado.mensaje || 'No fue posible guardar.');
            alert(resultado.mensaje);
            window.location.reload();
        } catch (error) {
            mostrarMensaje(error.message, true);
        }
    });

    window.verPersonal = async (id) => {
        try {
            const respuesta = await fetch(`/personal/${plural}/${id}`);
            if (!respuesta.ok) throw new Error('No fue posible consultar el registro.');
            const dato = await respuesta.json();
            const fecha = dato.fecha_ingreso ? new Date(dato.fecha_ingreso).toLocaleDateString('es-CO') : '—';
            const valores = [
                ['Nombre', dato.nombre], ['Documento', `${dato.tipo_documento} ${dato.documento}`],
                ['Correo', dato.correo], ['Teléfono', dato.telefono || '—'],
                ['Fecha de ingreso', fecha], ['Estado', dato.estado ? 'Activo' : 'Inactivo']
            ];
            document.getElementById('contenidoDetallePersonal').innerHTML = '<div class="detalle-personal">' +
                valores.map(([etiqueta, valor]) => `<div><strong>${etiqueta}</strong>${String(valor).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</div>`).join('') + '</div>';
            abrirModal('modalDetallePersonal');
        } catch (error) { mostrarMensaje(error.message, true); }
    };

    window.editarPersonal = async (id) => {
        try {
            const respuesta = await fetch(`/personal/${plural}/${id}`);
            if (!respuesta.ok) throw new Error('No fue posible consultar el registro.');
            const dato = await respuesta.json();
            campoId.value = id;
            campo('nombrePersonal').value = dato.nombre;
            campo('tipoDocumentoPersonal').value = dato.tipo_documento;
            campo('documentoPersonal').value = dato.documento;
            campo('correoPersonal').value = dato.correo;
            campo('telefonoPersonal').value = dato.telefono || '';
            campoContrasena.required = false;
            campoContrasena.value = '';
            grupoContrasena.style.display = 'none';
            document.getElementById('tituloModalPersonal').textContent = `Editar ${singular}`;
            abrirModal('modalPersonal');
        } catch (error) { mostrarMensaje(error.message, true); }
    };

    window.cambiarEstado = async (id, estado) => {
        const accion = estado ? 'activar' : 'inactivar';
        if (!confirm(`¿Deseas ${accion} este registro?`)) return;
        const datos = new FormData();
        datos.append('estado', String(estado));
        try {
            const respuesta = await fetch(`/personal/${plural}/${id}/estado`, { method: 'POST', body: datos });
            const resultado = await respuesta.json();
            if (!respuesta.ok || !resultado.exito) throw new Error(resultado.mensaje || 'No fue posible cambiar el estado.');
            window.location.reload();
        } catch (error) { mostrarMensaje(error.message, true); }
    };
});
