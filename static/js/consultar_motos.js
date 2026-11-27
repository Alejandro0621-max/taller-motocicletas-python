
// Cargar información de la motocicleta en el modal de edición
function editarMoto(boton) {

    // Obtener los datos del botón seleccionado
    const placa = boton.dataset.placa;
    const marca = boton.dataset.marca;
    const modelo = boton.dataset.modelo;
    const anio = boton.dataset.anio;
    const cilindraje = boton.dataset.cilindraje;
    const chasis = boton.dataset.chasis;
    const color = boton.dataset.color;
    const propietario = boton.dataset.propietario;

    // Cargar información en el formulario
    document.getElementById("placaOriginal").value = placa;
    document.getElementById("editarPlaca").value = placa;
    document.getElementById("editarMarca").value = marca;
    document.getElementById("editarModelo").value = modelo;
    document.getElementById("editarAnio").value = anio;
    document.getElementById("editarCilindraje").value = cilindraje;
    document.getElementById("editarChasis").value = chasis;
    document.getElementById("editarColor").value = color;
    document.getElementById("editarPropietario").value = propietario;

    // Abrir modal
    abrirModal("modalEditarMoto");
}


// Inicializar funcionalidades cuando el HTML esté cargado
document.addEventListener("DOMContentLoaded", function () {

    // BUSCADOR DINÁMICO DE MOTOCICLETAS
    const buscador = document.getElementById("buscarMoto");
    const filas = document.querySelectorAll(".fila-moto");
    const mensajeSinResultados = document.getElementById("sinResultados");

    buscador.addEventListener("input", function () {

        const texto = buscador.value.trim().toLowerCase();
        let resultados = 0;

        filas.forEach(function (fila) {

            const contenido = fila.textContent.toLowerCase();
            const coincide = contenido.includes(texto);

            fila.style.display = coincide ? "" : "none";

            if (coincide) {
                resultados++;
            }

        });

        mensajeSinResultados.style.display =
            resultados === 0 ? "block" : "none";

    });


    // ACTUALIZAR MOTOCICLETA
    const formulario = document.getElementById("formEditarMoto");

    formulario.addEventListener("submit", function (e) {

        e.preventDefault();

        const datos = new FormData(formulario);

        fetch(formulario.action, {
            method: "POST",
            body: datos
        })
        .then(response => response.json())
        .then(respuesta => {

            if (respuesta.exito) {

                alert(respuesta.mensaje);

                cerrarModal("modalEditarMoto");

                location.reload();

            } else {

                alert(respuesta.mensaje);

            }

        })
        .catch(error => {
            console.error("Error al actualizar motocicleta:", error);
            alert("Ocurrió un error al comunicarse con el servidor.");
        });

    });

});
