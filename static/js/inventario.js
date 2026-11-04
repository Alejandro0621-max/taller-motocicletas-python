
//Recibe la peticion al dar click en los botones de guardar
document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("formNuevoProducto");
    const formularioStock = document.getElementById("formActualizarStock");
    const buscador = document.getElementById("buscarRepuesto");


    formulario.addEventListener("submit", registrarProducto);
    formularioStock.addEventListener("submit", actualizarStock);
    buscador.addEventListener("input", filtrarRepuestos);

});

//Registrar nuevo producto (MODAL primera ventana)
async function registrarProducto(event) {

    event.preventDefault();

    const formulario = document.getElementById("formNuevoProducto");

    const datos = {
        codigo: document.getElementById("codigo").value.trim(),
        nombre: document.getElementById("nombre").value.trim(),
        id_categoria: document.getElementById("categoria").value,
        valor: document.getElementById("valor").value,
        stock: document.getElementById("stock").value,
        minimo: document.getElementById("minimo").value,
        descripcion: document.getElementById("descripcion").value.trim()
    };

    try {

        const respuesta = await fetch("/registrar-repuesto", {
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

        } else {

            alert(resultado.error);

        }

    } catch (error) {

        console.error("Error al registrar el producto:", error);
        alert("No fue posible conectar con el servidor.");

    }
}


// BUSCAR PRODUCTO POR PLACA (MODAL Segunda ventana)
document.addEventListener("DOMContentLoaded", function () {

    const btnBuscar = document.getElementById("btnBuscarProducto");

    btnBuscar.addEventListener("click", buscarProducto);

});


async function buscarProducto() {

    const codigo = document.getElementById("codigoStock").value.trim();

    if (!codigo) {
        alert("Ingresa el código del producto");
        return;
    }

    try {

        const respuesta = await fetch(
            `/buscar-repuesto/${encodeURIComponent(codigo)}`
        );

        if (respuesta.status === 404) {
            alert("Código no encontrado");
            return;
        }

        if (!respuesta.ok) {
            throw new Error("Error al consultar el producto");
        }

        const repuesto = await respuesta.json();

        document.getElementById("nombreProducto").value = repuesto.nombre;

        document.getElementById("stockActual").value = repuesto.stock;

        document.getElementById("informacionProducto").hidden = false;

    } catch (error) {

        console.error(error);
        alert("No fue posible consultar el producto");

    }

}

// ACTUALIZAR STOCK (MODAL segunda ventana)
async function actualizarStock(event) {

    event.preventDefault();

    const formulario = document.getElementById("formActualizarStock");

    const datos = {
        codigo: document.getElementById("codigoStock").value.trim(),
        cantidad: document.getElementById("cantidadIngreso").value
    };

    // Aquí continuaremos con la petición fetch.
    try {

        const respuesta = await fetch("/actualizar-stock", {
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

            document.getElementById("informacionProducto").hidden = true;

        } else {

            alert(resultado.error);

        }

    } catch (error) {

        console.error("Error al actualizar Stock", error);
        alert("No fue posible conectar con el servidor.");

    }
}

// Filtro de repuestos por nombre
function filtrarRepuestos() {

    const busqueda = document.getElementById("buscarRepuesto").value.toLowerCase();

    const filas = document.querySelectorAll("#listaRepuestos tr");

    filas.forEach(fila => {

        const nombre = fila.cells[1].textContent.toLowerCase();

        if (nombre.includes(busqueda)) {
            fila.style.display = "";
        } else {
            fila.style.display = "none";
        }

    });

}