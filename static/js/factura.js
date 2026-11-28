
document.addEventListener("DOMContentLoaded", function () {

    // Dirección de edición de la prefactura consultada
    let urlEditarActual = null;

    const formatoMoneda = new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 2
    });

    const btnEditarFactura = document.getElementById("btnEditarFactura");
    const avisoSoloConsulta = document.getElementById("avisoSoloConsulta");
    const modalDetalle = document.getElementById("modalDetalleFactura");

    const btnMarcarPagada = document.getElementById("btnMarcarPagada");

    let idVentaActual = null;
    let filaActual = null;

    // Crear una fila de tabla a partir de una lista de textos
    function crearFila(valores) {

        const fila = document.createElement("tr");

        valores.forEach(function (valor) {
            const celda = document.createElement("td");
            celda.textContent = valor;
            fila.appendChild(celda);
        });

        return fila;
    }


    // Mensaje cuando una tabla no tiene registros
    function crearFilaVacia(columnas, mensaje) {

        const fila = document.createElement("tr");
        const celda = document.createElement("td");

        celda.colSpan = columnas;
        celda.textContent = mensaje;

        fila.appendChild(celda);

        return fila;
    }


    function textoEstado(estado) {

        if (estado === "factura") return "Factura";
        if (estado === "prefactura") return "Prefactura";

        return "Anulada";
    }


    // VER DETALLE

    document.querySelectorAll(".btn-ver-factura").forEach(function (boton) {

        boton.addEventListener("click", async function () {

            try {

                const respuesta = await fetch(boton.dataset.url);
                const datos = await respuesta.json();

                if (!respuesta.ok || !datos.ok) {
                    throw new Error(
                        datos.mensaje || "No se pudo consultar el documento."
                    );
                }

                const venta = datos.venta;
                idVentaActual = venta.id_venta;
                filaActual = boton.closest("tr");

                document.getElementById("detalleEstadoFactura").textContent =
                    textoEstado(venta.estado);

                document.getElementById("detalleDocumento").textContent =
                    venta.documento;

                document.getElementById("detalleFecha").textContent =
                    venta.fecha || "—";

                document.getElementById("detalleCliente").textContent =
                    venta.cliente;

                document.getElementById("detalleIdentificacion").textContent =
                    venta.identificacion;

                document.getElementById("detalleVendedor").textContent =
                    venta.vendedor;

                document.getElementById("detalleOrden").textContent =
                    venta.orden || "Venta directa / Sin orden";

                document.getElementById("detallePago").textContent =
                    venta.pago;

                document.getElementById("detalleObservacionesFactura").textContent =
                    venta.observaciones || "Sin observaciones";


                // Repuestos
                const tablaRepuestos = document.getElementById(
                    "detalleRepuestosFactura"
                );

                tablaRepuestos.replaceChildren();

                if (datos.repuestos.length > 0) {

                    datos.repuestos.forEach(function (repuesto) {
                        tablaRepuestos.appendChild(crearFila([
                            repuesto.codigo,
                            repuesto.nombre,
                            repuesto.cantidad,
                            formatoMoneda.format(repuesto.valor),
                            formatoMoneda.format(repuesto.subtotal)
                        ]));
                    });

                } else {

                    tablaRepuestos.appendChild(
                        crearFilaVacia(5, "Sin repuestos.")
                    );

                }


                // Servicios de la orden
                const tablaServicios = document.getElementById(
                    "detalleServiciosFactura"
                );

                tablaServicios.replaceChildren();

                if (datos.servicios.length > 0) {

                    datos.servicios.forEach(function (servicio) {
                        tablaServicios.appendChild(crearFila([
                            servicio.codigo,
                            servicio.servicio,
                            servicio.mecanico,
                            formatoMoneda.format(servicio.valor)
                        ]));
                    });

                } else {

                    tablaServicios.appendChild(
                        crearFilaVacia(4, "Sin servicios asociados.")
                    );

                }


                // Totales
                document.getElementById("detalleTotalRepuestos").textContent =
                    formatoMoneda.format(datos.total_repuestos);

                document.getElementById("detalleTotalServicios").textContent =
                    formatoMoneda.format(datos.total_servicios);

                document.getElementById("detalleTotalFactura").textContent =
                    formatoMoneda.format(venta.total);


                // Solo las prefacturas se pueden editar
                const editable = venta.estado === "prefactura";

                urlEditarActual = editable ? boton.dataset.editarUrl : null;

                btnEditarFactura.hidden = !editable;

                // Solo las facturas pendientes pueden marcarse como pagadas
                const pendientePago =
                    venta.estado === "factura" &&
                    venta.pago === "Pendiente Pago";

                btnMarcarPagada.hidden = !pendientePago;

                // Mensaje informativo según el estado del documento
                avisoSoloConsulta.hidden = editable;

                if (!editable) {

                    if (venta.estado === "factura") {
                        avisoSoloConsulta.textContent =
                            "Factura confirmada: solo puedes actualizar el estado de pago.";

                    } else {
                        avisoSoloConsulta.textContent =
                            "Las facturas anuladas son únicamente de consulta.";
                    }

                }

                abrirModal("modalDetalleFactura");

            } catch (error) {

                console.error("Error al consultar el documento:", error);

                alert(error.message);

            }

        });

    });


    // EDITAR PREFACTURA

    btnEditarFactura.addEventListener("click", function () {

        if (!urlEditarActual) {
            alert("Este documento no se puede editar.");
            return;
        }

        window.location.href = urlEditarActual;

    });

    // MARCAR FACTURA COMO PAGADA

    btnMarcarPagada.addEventListener("click", async function () {

        if (!idVentaActual) {
            alert("No se pudo identificar la factura.");
            return;
        }

        const confirmar = window.confirm(
            "¿Confirmas que esta factura ya fue pagada?"
        );

        if (!confirmar) {
            return;
        }

        btnMarcarPagada.disabled = true;
        btnMarcarPagada.textContent = "Actualizando...";

        try {

            const url = btnMarcarPagada.dataset.urlBase.replace(
                /\/0$/,
                `/${idVentaActual}`
            );

            const respuesta = await fetch(url, {
                method: "POST"
            });

            const resultado = await respuesta.json();

            if (!respuesta.ok || !resultado.ok) {
                throw new Error(
                    resultado.mensaje ||
                    "No fue posible actualizar el pago."
                );
            }

            // Actualizar el modal
            document.getElementById("detallePago").textContent = "Pagada";

            // Actualizar la columna de pago en el listado
            if (filaActual) {
                filaActual.cells[5].textContent = "Pagada";
            }

            // Ocultar el botón porque ya no está pendiente
            btnMarcarPagada.hidden = true;

            alert("La factura fue marcada como pagada correctamente.");

        } catch (error) {

            alert(error.message);

        } finally {

            btnMarcarPagada.disabled = false;
            btnMarcarPagada.textContent = "Marcar como pagada";

        }

    });


    // Cerrar al hacer clic fuera del contenido
    modalDetalle.addEventListener("click", function (evento) {

        if (evento.target === modalDetalle) {
            cerrarModal("modalDetalleFactura");
        }

    });

});
