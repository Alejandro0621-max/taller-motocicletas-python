// Vinculacion de los elementos
document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("formNuevoServicio");
    const buscador = document.getElementById("buscarServicio");

    formulario.addEventListener("submit", registrarServicio);
    buscador.addEventListener("input", filtrarServicios);

});


// Registra nuevo servicio
async function registrarServicio(event) {

    event.preventDefault();

    const formulario = document.getElementById("formNuevoServicio");

    const datos = {
        codigo: document.getElementById("codigoServicio").value.trim(),
        nombre: document.getElementById("nombreServicio").value.trim(),
        valor: document.getElementById("valorServicio").value,
        descripcion: document.getElementById("descripcionServicio").value.trim()
    };

    try {

        const respuesta = await fetch("/registrar-servicio", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (respuesta.ok) {

            alert(resultado.mensaje);

            formulario.reset();

            window.location.reload();

        } else {

            alert(resultado.error);

        }

    } catch (error) {

        console.error("Error al registrar el servicio:", error);

        alert("No fue posible conectar con el servidor.");

    }

}

// Filtro de repuestos por nombre
function filtrarServicios() {

    const busqueda = document.getElementById("buscarServicio").value.toLowerCase();

    const filas = document.querySelectorAll("#listaServicios tr");

    filas.forEach(fila => {

        const nombre = fila.cells[1].textContent.toLowerCase();

        if (nombre.includes(busqueda)) {
            fila.style.display = "";
        } else {
            fila.style.display = "none";
        }

    });

}