
document.addEventListener("DOMContentLoaded", function () {

    // ELEMENTOS DEL MODAL Y FORMULARIO
    const modalRegistro = document.getElementById("modalRegistroMoto");
    const formulario = document.getElementById("formMoto");


    // CERRAR AL HACER CLIC FUERA DEL CONTENIDO
    modalRegistro.addEventListener("click", function (evento) {

        if (evento.target === modalRegistro) {
            cerrarModal("modalRegistroMoto");
        }

    });


    // REGISTRAR MOTOCICLETA
    formulario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        const datos = new FormData(formulario);

        fetch(formulario.action, {
            method: "POST",
            body: datos
        })

        .then(respuesta => respuesta.json())

        .then(data => {

            alert(data.mensaje);

            if (data.exito) {
                formulario.reset();
                cerrarModal("modalRegistroMoto");
                location.reload();
            }

        })

        .catch(error => {
            console.error("Error:", error);
            alert("No fue posible conectar con el servidor.");
        });

    });

});
