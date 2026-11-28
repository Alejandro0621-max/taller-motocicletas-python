
document.addEventListener("DOMContentLoaded", function () {

    // Identificador de la orden que se está consultando
    let idOrdenActual = null;

    // Botón para editar la orden
    const btnEditarOrden = document.getElementById("btnEditarOrden");

    // Botones para consultar las órdenes
    const botonesVer = document.querySelectorAll(".btn-ver-orden");

    botonesVer.forEach(function (boton) {

        boton.addEventListener("click", async function () {

            const url = this.dataset.url;

            try {

                const respuesta = await fetch(url);

                if (!respuesta.ok) {
                    throw new Error("No se pudo consultar la orden.");
                }

                const datos = await respuesta.json();

                // Información general de la orden
                const orden = datos.orden;

                // Guardar el identificador de la orden consultada
                idOrdenActual = orden.id_ordenservicio;

                document.getElementById("detalleNumeroOrden").textContent =
                    orden.numero_orden;

                document.getElementById("detallePlaca").textContent =
                    orden.placa;

                document.getElementById("detalleObservaciones").textContent =
                    orden.observaciones || "Sin observaciones";

                document.getElementById("detalleEstado").textContent =
                    orden.estado;


                // Servicios asociados
                const tablaServicios = document.getElementById("detalleServicios");

                // Limpiar contenido anterior
                tablaServicios.replaceChildren();

                if (datos.detalles.length > 0) {

                    datos.detalles.forEach(function (servicio) {

                        const fila = document.createElement("tr");

                        const codigo = document.createElement("td");
                        codigo.textContent = servicio.codigo;

                        const nombre = document.createElement("td");
                        nombre.textContent = servicio.servicio;

                        const mecanico = document.createElement("td");
                        mecanico.textContent = servicio.mecanico;

                        const valor = document.createElement("td");
                        valor.textContent = new Intl.NumberFormat("es-CO", {
                            style: "currency",
                            currency: "COP",
                            maximumFractionDigits: 0
                        }).format(Number(servicio.valor));

                        fila.append(codigo, nombre, mecanico, valor);

                        tablaServicios.appendChild(fila);

                    });

                } else {

                    const fila = document.createElement("tr");
                    const celda = document.createElement("td");

                    celda.colSpan = 4;
                    celda.textContent =
                        "Esta orden no tiene servicios registrados.";

                    fila.appendChild(celda);
                    tablaServicios.appendChild(fila);

                }

                // Mostrar modal
                abrirModal("modalDetalleOrden");

            } catch (error) {

                console.error("Error al consultar la orden:", error);

                alert("No fue posible consultar la información de la orden.");

            }

        });

    });


    // EDITAR ORDEN

    if (btnEditarOrden) {

        btnEditarOrden.addEventListener("click", function () {

            if (!idOrdenActual) {
                alert("No se pudo identificar la orden.");
                return;
            }

            window.location.href =
                `/orden_servicio/editar_orden/${idOrdenActual}`;

        });

    }

    
    // BUSCADOR DE ÓRDENES DE SERVICIO

    const buscadorOrdenes = document.getElementById("buscarOrdenes");

    if (buscadorOrdenes) {

        buscadorOrdenes.addEventListener("input", function () {

            const texto = this.value
                .trim()
                .toLowerCase();

            const filas = document.querySelectorAll(
                ".tarjeta-tabla tbody tr"
            );

            filas.forEach(function (fila) {

                const contenido = fila.textContent.toLowerCase();

                fila.style.display = contenido.includes(texto)
                    ? ""
                    : "none";

            });

        });

    }


});

