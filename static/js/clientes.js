document.addEventListener("DOMContentLoaded", function () {

    // Elementos del modal
    const modalRegistro = document.getElementById("modalRegistroCliente");

    const btnAbrir = document.getElementById("btnAbrirRegistro");
    const btnCerrar = document.getElementById("btnCerrarRegistro");
    const btnCancelar = document.getElementById("btnCancelarRegistro");


    // ABRIR MODAL
    btnAbrir.addEventListener("click", function () {
        abrirModal("modalRegistroCliente");
    });


    // CERRAR MODAL
    btnCerrar.addEventListener("click", function () {
        cerrarModal("modalRegistroCliente");
    });

    btnCancelar.addEventListener("click", function () {
        cerrarModal("modalRegistroCliente");
    });


    // CERRAR AL HACER CLIC FUERA DEL CONTENIDO
    modalRegistro.addEventListener("click", function (evento) {

        if (evento.target === modalRegistro) {
            cerrarModal("modalRegistroCliente");
        }

    });

});


document.addEventListener("DOMContentLoaded", function () {

    // ELEMENTOS DEL MODAL
    const modalRegistro = document.getElementById("modalRegistroCliente");

    const btnAbrir = document.getElementById("btnAbrirRegistro");
    const btnCerrar = document.getElementById("btnCerrarRegistro");
    const btnCancelar = document.getElementById("btnCancelarRegistro");

    const formulario = document.getElementById("formNuevoCliente");


    // ABRIR MODAL
    btnAbrir.addEventListener("click", function () {
        abrirModal("modalRegistroCliente");
    });


    // CERRAR MODAL
    btnCerrar.addEventListener("click", function () {
        cerrarModal("modalRegistroCliente");
    });

    btnCancelar.addEventListener("click", function () {
        cerrarModal("modalRegistroCliente");
    });


    // CERRAR AL HACER CLIC FUERA DEL CONTENIDO
    modalRegistro.addEventListener("click", function (evento) {

        if (evento.target === modalRegistro) {
            cerrarModal("modalRegistroCliente");
        }

    });


    // REGISTRAR CLIENTE
    formulario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        const datos = new FormData(formulario);

        fetch("/clientes/registrar", {
            method: "POST",
            body: datos
        })

        .then(respuesta => respuesta.json())

        .then(data => {

            alert(data.mensaje);

            if (data.exito) {
                formulario.reset();
                cerrarModal("modalRegistroCliente");
                location.reload();
            }

        })

        .catch(error => {
            console.error("Error:", error);
            alert("No fue posible conectar con el servidor.");
        });

    });

});
