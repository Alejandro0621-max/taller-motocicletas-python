
document.addEventListener("DOMContentLoaded", function () {


    // Buscador de clientes

    const buscador = document.getElementById("buscarCliente");
    const filasClientes = document.querySelectorAll(".fila-cliente");
    const mensajeSinResultados = document.getElementById("sinResultados");

    buscador.addEventListener("input", function () {

        const criterio = buscador.value.toLowerCase().trim();
        let coincidencias = 0;

        filasClientes.forEach(function (fila) {

            const nombre = fila.cells[1].textContent.toLowerCase();
            const documento = fila.cells[0].textContent.toLowerCase();

            const coincide =
                nombre.includes(criterio) ||
                documento.includes(criterio);

            fila.hidden = !coincide;

            if (coincide) {
                coincidencias++;
            }
        });

        mensajeSinResultados.hidden = coincidencias > 0;
    });


    // Modal de editar cliente

    const botonesEditar = document.querySelectorAll(".btn-editar");

    const modalEdicion = document.getElementById("modalEditarCliente");

    const btnCerrarEdicion = document.getElementById("btnCerrarEdicion");
    const btnCancelarEdicion = document.getElementById("btnCancelarEdicion");


    // Abrir modal y cargar información del cliente
    botonesEditar.forEach(function (boton) {

        boton.addEventListener("click", function () {

            // Obtener información del botón
            const id = boton.dataset.id;
            const tipoDocumento = boton.dataset.tipoDocumento;
            const documento = boton.dataset.documento;
            const nombre = boton.dataset.nombre;
            const correo = boton.dataset.correo;
            const telefono = boton.dataset.telefono;

            // Cargar información en los campos del modal
            document.getElementById("editarIdCliente").value = id;
            document.getElementById("editarTipoDocumento").value = tipoDocumento;
            document.getElementById("editarDocumento").value = documento;
            document.getElementById("editarNombre").value = nombre;
            document.getElementById("editarCorreo").value = correo;
            document.getElementById("editarTelefono").value = telefono;

            // Abrir modal
            abrirModal("modalEditarCliente");

        });

    });


    // Cerrar modal con la X
    btnCerrarEdicion.addEventListener("click", function () {
        cerrarModal("modalEditarCliente");
    });


    // Cerrar modal con Cancelar
    btnCancelarEdicion.addEventListener("click", function () {
        cerrarModal("modalEditarCliente");
    });


    // Cerrar modal al pulsar fuera del contenido
    modalEdicion.addEventListener("click", function (evento) {

        if (evento.target === modalEdicion) {
            cerrarModal("modalEditarCliente");
        }

    });

});


// ==========================================
// ACTUALIZAR CLIENTE
// ==========================================

const formularioEdicion = document.getElementById("formEditarCliente");

formularioEdicion.addEventListener("submit", function (evento) {

    // Evitar que el formulario recargue la página
    evento.preventDefault();

    // Capturar todos los campos del formulario
    const datosFormulario = new FormData(formularioEdicion);

    fetch("/clientes/actualizar", {
        method: "POST",
        body: datosFormulario
    })
        .then(respuesta => respuesta.json())
        .then(datos => {

            if (datos.exito) {

                // Informar que la actualización fue exitosa
                alert(datos.mensaje);

                // Cerrar el modal
                cerrarModal("modalEditarCliente");

                // Recargar la página para mostrar los datos actualizados
                location.reload();

            } else {

                alert(datos.mensaje);

            }

        })
        .catch(error => {

            console.error("Error al actualizar el cliente:", error);

        });

    // Comprobar los datos capturados
    console.log("Datos para actualizar:");

    for (const [campo, valor] of datosFormulario.entries()) {
        console.log(campo, valor);
    }

});