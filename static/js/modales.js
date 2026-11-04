// ABRIR MODAL
function abrirModal(idModal) {
    document.getElementById(idModal).classList.add("activo");
}

// CERRAR MODAL
function cerrarModal(idModal) {
    document.getElementById(idModal).classList.remove("activo");
}

// MUESTRA FORMULARIO
function mostrarFormulario(tipo) {

    const formularioNuevo =
        document.getElementById("formNuevoProducto");

    const formularioStock =
        document.getElementById("formActualizarStock");

    formularioNuevo.hidden = tipo !== "nuevo";
    formularioStock.hidden = tipo !== "stock";
}

