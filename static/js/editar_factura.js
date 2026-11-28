
document.addEventListener("DOMContentLoaded", () => {

    // DATOS ENVIADOS DESDE FLASK

    const venta = JSON.parse(
        document.getElementById("datosVenta").textContent
    );

    const repuestosFactura = JSON.parse(
        document.getElementById("datosRepuestosFactura").textContent
    );

    const ordenes = JSON.parse(
        document.getElementById("datosOrdenes").textContent
    );

    const urls = window.editarFacturaUrls;


    // ELEMENTOS DEL DOCUMENTO

    const formulario = document.getElementById("formFactura");
    const btnGuardar = document.getElementById("btnGuardarCambios");

    const selectorCliente = document.getElementById("cliente");
    const selectorOrden = document.getElementById("ordenServicio");
    const tipoDocumentoCliente = document.getElementById("tipoDocumentoCliente");
    const numeroDocumentoCliente = document.getElementById("numeroDocumentoCliente");
    const buscarCliente = document.getElementById("buscarCliente");

    const resultadoBusquedaCliente = document.getElementById("resultadoBusquedaCliente");
    const datosClienteEncontrado = document.getElementById("datosClienteEncontrado");
    const botonRegistrarCliente = document.getElementById("abrirModalCliente");

    const tablaDetalle = document.getElementById("detalleFactura");
    const catalogo = document.getElementById("catalogoRepuestos");
    const mensajeDetalle = document.getElementById("mensajeDetalle");

    const modalCliente = document.getElementById("modalCliente");
    const formularioCliente = document.getElementById("formCliente");

    // MODAL DE FACTURACIÓN

    const btnFacturar = document.getElementById("btnFacturarDirectamente");
    const modalFacturar = document.getElementById("modalFacturar");
    const estadoPagoFacturar = document.getElementById("estadoPagoFacturar");

    const btnConfirmarFacturar = document.getElementById("confirmarModalFacturar");
    const btnCerrarFacturar = document.getElementById("cerrarModalFacturar");
    const btnCancelarFacturar = document.getElementById("cancelarModalFacturar");

    let pagoSeleccionado = null;

    // Servicios de la orden seleccionada (solo lectura)
    let serviciosOrden = [];

    // Evita aplicar respuestas atrasadas al cambiar de orden rápidamente
    let solicitudServicios = 0;

    btnGuardar.addEventListener("click", () => {
        pagoSeleccionado = null;
    });


    // FUNCIONES GENERALES

    function formatoMoneda(valor) {

        return new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            maximumFractionDigits: 2
        }).format(Number(valor) || 0);

    }


    function buscarOpcionRepuesto(codigo) {

        const buscado = codigo.trim().toLowerCase();

        return Array.from(catalogo.options).find(
            opcion =>
                (opcion.dataset.codigo || "").toLowerCase() === buscado
        ) || null;

    }


    // ORDEN DE SERVICIO

    // Solo se listan las órdenes del cliente actual (el servidor ya
    // excluyó las asociadas a otra venta).
    function cargarOrdenes() {

        const idCliente = Number(selectorCliente.value);
        const seleccionada = selectorOrden.value;

        selectorOrden.replaceChildren();

        selectorOrden.add(
            new Option("Venta directa / Sin orden", "")
        );

        ordenes
            .filter(orden => Number(orden.id_cliente) === idCliente)
            .forEach(orden => {

                const opcion = new Option(
                    `${orden.numero_orden} - ${orden.cliente} - ` +
                    `${orden.placa} (${orden.estado})`,
                    String(orden.id_ordenservicio)
                );

                opcion.dataset.moto = orden.placa;

                selectorOrden.add(opcion);

            });

        const sigueDisponible = Array.from(selectorOrden.options).some(
            opcion => opcion.value === String(seleccionada)
        );

        selectorOrden.value = sigueDisponible ? String(seleccionada) : "";

    }


    function actualizarMoto() {

        const opcion = selectorOrden.selectedOptions[0];

        document.getElementById("motocicleta").value =
            opcion && opcion.dataset.moto ? opcion.dataset.moto : "";

    }


    async function cargarServiciosOrden() {

        const idOrden = selectorOrden.value;
        const solicitud = ++solicitudServicios;

        serviciosOrden = [];
        actualizarTablaServicios();

        if (!idOrden) {
            return;
        }

        try {

            const respuesta = await fetch(
                urls.serviciosOrden.replace(
                    "/orden/0/",
                    `/orden/${encodeURIComponent(idOrden)}/`
                )
            );

            const resultado = await respuesta.json();

            if (!respuesta.ok || !resultado.ok) {
                throw new Error(resultado.mensaje);
            }

            // Ignorar respuestas de una selección anterior
            if (solicitud !== solicitudServicios) {
                return;
            }

            serviciosOrden = resultado.servicios;
            actualizarTablaServicios();

        } catch (error) {

            alert(error.message);

        }

    }


    selectorOrden.addEventListener("change", () => {

        actualizarMoto();
        cargarServiciosOrden();

    });


    // Filas de servicios: solo lectura, siempre al inicio de la tabla.
    function actualizarTablaServicios() {

        tablaDetalle.querySelectorAll(
            "tr[data-tipo='servicio']"
        ).forEach(fila => fila.remove());

        const filas = serviciosOrden.map(servicio => {

            const fila = document.createElement("tr");
            fila.dataset.tipo = "servicio";

            const celdas = [
                ["numero-linea", ""],
                [null, "Servicio"],
                [null, servicio.codigo],
                [null, `${servicio.servicio} - ${servicio.mecanico}`],
                [null, "1"],
                [null, formatoMoneda(servicio.valor)],
                ["subtotal", formatoMoneda(servicio.valor)],
                [null, ""]
            ];

            celdas.forEach(([clase, texto]) => {
                const celda = document.createElement("td");
                if (clase) celda.className = clase;
                celda.textContent = texto;
                fila.appendChild(celda);
            });

            return fila;

        });

        tablaDetalle.prepend(...filas);

        calcularTotales();

    }


    // GESTIÓN DE CLIENTES

    function mostrarCliente(cliente, mensaje) {

        selectorCliente.value = cliente.id_cliente;

        tipoDocumentoCliente.value = cliente.tipo_documento;
        numeroDocumentoCliente.value = cliente.documento;

        document.getElementById("nombreCliente").value =
            cliente.nombre || "";

        document.getElementById("correoCliente").value =
            cliente.correo || "";

        document.getElementById("telefonoCliente").value =
            cliente.telefono || "";

        datosClienteEncontrado.hidden = false;
        botonRegistrarCliente.hidden = true;

        resultadoBusquedaCliente.textContent =
            mensaje || "Cliente encontrado correctamente.";

    }


    function limpiarCliente() {

        selectorCliente.value = "";

        document.getElementById("nombreCliente").value = "";
        document.getElementById("correoCliente").value = "";
        document.getElementById("telefonoCliente").value = "";

        datosClienteEncontrado.hidden = true;
        botonRegistrarCliente.hidden = true;

        // Sin cliente no hay órdenes que mostrar
        sincronizarOrdenConCliente();

    }


    // Al cambiar de cliente se vuelve a filtrar la lista de órdenes.
    // Si la orden elegida ya no corresponde, se quita de la prefactura.
    function sincronizarOrdenConCliente() {

        const anterior = selectorOrden.value;

        cargarOrdenes();

        if (anterior && selectorOrden.value !== anterior) {

            actualizarMoto();
            cargarServiciosOrden();

            alert(
                "La orden de servicio seleccionada no pertenece a este " +
                "cliente, por lo que se quitó de la prefactura."
            );

        }

    }


    buscarCliente.addEventListener("click", async () => {

        const tipo = tipoDocumentoCliente.value;
        const documento = numeroDocumentoCliente.value.trim();

        if (!tipo || !documento) {
            alert("Ingresa el tipo y número de documento.");
            return;
        }

        try {

            const respuesta = await fetch(
                urls.buscarCliente,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        tipo_documento: tipo,
                        documento: documento
                    })
                }
            );

            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(resultado.mensaje);
            }

            if (!resultado.existe) {

                limpiarCliente();

                resultadoBusquedaCliente.textContent =
                    "No se encontró el cliente. Puedes registrarlo.";

                botonRegistrarCliente.hidden = false;

                return;
            }

            mostrarCliente(resultado.cliente);
            sincronizarOrdenConCliente();

        } catch (error) {

            alert(error.message);

        }

    });


    // MODAL DE REGISTRO DE CLIENTE

    function abrirModalCliente() {

        formularioCliente.reset();

        formularioCliente.elements["tipo_documento"].value =
            tipoDocumentoCliente.value || "CC";

        formularioCliente.elements["documento"].value =
            numeroDocumentoCliente.value.trim();

        modalCliente.classList.add("activo");

    }


    function cerrarModalCliente() {

        modalCliente.classList.remove("activo");
        formularioCliente.reset();

    }


    botonRegistrarCliente.addEventListener("click", abrirModalCliente);

    document.getElementById("cerrarModalCliente")
        .addEventListener("click", cerrarModalCliente);

    document.getElementById("cancelarModalCliente")
        .addEventListener("click", cerrarModalCliente);


    formularioCliente.addEventListener("submit", async (e) => {

        e.preventDefault();

        const datos = Object.fromEntries(
            new FormData(formularioCliente).entries()
        );

        try {

            const respuesta = await fetch(
                urls.registrarCliente,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(datos)
                }
            );

            const resultado = await respuesta.json();

            if (!respuesta.ok || !resultado.ok) {
                throw new Error(resultado.mensaje);
            }

            mostrarCliente({
                id_cliente: resultado.id_cliente,
                nombre: resultado.nombre,
                tipo_documento: resultado.tipo_documento,
                documento: resultado.documento,
                correo: datos.correo,
                telefono: datos.telefono
            });

            sincronizarOrdenConCliente();

            cerrarModalCliente();

            alert("Cliente registrado correctamente.");

        } catch (error) {

            alert(error.message);

        }

    });


    // REPUESTOS

    // Completa una fila con el repuesto elegido
    function fijarRepuesto(fila, opcion, valor, cantidad) {

        fila.dataset.idRepuesto = opcion.value;
        fila.dataset.stock = opcion.dataset.stock;

        fila.querySelector(".codigo-repuesto").value =
            opcion.dataset.codigo;

        fila.querySelector(".descripcion-repuesto").textContent =
            opcion.dataset.nombre;

        const campoCantidad = fila.querySelector(".cantidad");

        campoCantidad.disabled = false;
        campoCantidad.max = opcion.dataset.stock;
        campoCantidad.value = cantidad;

        fila.querySelector(".valor").value = valor;

    }


    function reiniciarFila(fila, descripcion) {

        fila.removeAttribute("data-id-repuesto");
        fila.removeAttribute("data-stock");

        fila.querySelector(".descripcion-repuesto").textContent =
            descripcion;

        const campoCantidad = fila.querySelector(".cantidad");

        campoCantidad.disabled = true;
        campoCantidad.value = 1;

        fila.querySelector(".valor").value = "";

    }


    // linea: repuesto que ya forma parte de la prefactura (opcional)
    function agregarFilaRepuesto(linea = null) {

        const fila = document.createElement("tr");

        fila.dataset.tipo = "repuesto";

        fila.innerHTML = `
            <td class="numero-linea"></td>

            <td>Repuesto</td>

            <td>
                <input
                    type="text"
                    class="codigo-repuesto"
                    placeholder="Ingrese código"
                >
            </td>

            <td class="descripcion-repuesto">
                Pendiente
            </td>

            <td>
                <input
                    type="number"
                    class="cantidad"
                    min="1"
                    step="1"
                    value="1"
                    disabled
                >
            </td>

            <td>
                <input
                type="number"
                class="valor"
                min="0"
                step="0.01"
                value=""
            >
            </td>

            <td class="subtotal">$0</td>

            <td class="col-eliminar">
                <button type="button" class="btn-quitar">×</button>
            </td>
        `;

        tablaDetalle.appendChild(fila);

        const campoCodigo = fila.querySelector(".codigo-repuesto");
        const campoCantidad = fila.querySelector(".cantidad");


        // BUSCAR REPUESTO POR CÓDIGO

        campoCodigo.addEventListener("change", () => {

            const opcion = buscarOpcionRepuesto(campoCodigo.value);

            if (!opcion) {

                reiniciarFila(fila, "Repuesto no encontrado");
                calcularTotales();

                alert("No se encontró el repuesto.");

                return;
            }

            // EVITAR REPETIR EL MISMO REPUESTO

            const duplicado = Array.from(
                tablaDetalle.querySelectorAll("tr[data-tipo='repuesto']")
            ).some(
                otraFila =>
                    otraFila !== fila &&
                    otraFila.dataset.idRepuesto === opcion.value
            );

            if (duplicado) {

                campoCodigo.value = "";
                reiniciarFila(fila, "Pendiente");
                calcularTotales();

                alert("Este repuesto ya está agregado.");

                return;
            }

            // Si el repuesto ya estaba en la prefactura se conserva su
            // valor; si es nuevo se usa el valor actual del catálogo.
            const previo = repuestosFactura.find(
                item => String(item.id_repuesto) === opcion.value
            );

            fijarRepuesto(
                fila,
                opcion,
                previo ? previo.valor : opcion.dataset.valor,
                1
            );

            calcularTotales();

        });


        // CAMBIAR CANTIDAD

        campoCantidad.addEventListener("input", () => {

            if (!fila.dataset.idRepuesto) return;

            const stock = Number(fila.dataset.stock);

            if (
                campoCantidad.value !== "" &&
                Number(campoCantidad.value) < 1
            ) {
                campoCantidad.value = 1;
            }

            if (Number(campoCantidad.value) > stock) {

                campoCantidad.value = stock;

                alert("La cantidad supera el stock disponible.");
            }

            calcularTotales();

        });


        // ELIMINAR FILA

        fila.querySelector(".btn-quitar").addEventListener(
            "click", () => {

                fila.remove();
                calcularTotales();

            }
        );


        // Línea existente de la prefactura
        if (linea) {

            const opcion = Array.from(catalogo.options).find(
                item => item.value === String(linea.id_repuesto)
            );

            if (opcion) {

                fijarRepuesto(
                    fila,
                    opcion,
                    linea.valor,
                    linea.cantidad
                );

            } else {

                // No debería ocurrir: el catálogo incluye estos repuestos
                campoCodigo.value = linea.codigo;
                fila.querySelector(".descripcion-repuesto").textContent =
                    `${linea.nombre} (no disponible en el catálogo)`;

            }

        }

        calcularTotales();

        return fila;

    }


    document.getElementById("agregarRepuesto")
        .addEventListener("click", () => {

            const fila = agregarFilaRepuesto();

            fila.querySelector(".codigo-repuesto").focus();

        });


    // CÁLCULO DE TOTALES

    function calcularTotales() {

        let totalRepuestos = 0;

        const filas = tablaDetalle.querySelectorAll("tr");

        filas.forEach((fila, index) => {

            fila.querySelector(".numero-linea").textContent =
                index + 1;

            if (fila.dataset.tipo === "repuesto") {

                const cantidad = Number(
                    fila.querySelector(".cantidad").value
                );

                const valor = Number(
                    fila.querySelector(".valor").value
                );

                const subtotal = fila.dataset.idRepuesto
                    ? cantidad * valor
                    : 0;

                fila.querySelector(".subtotal").textContent =
                    formatoMoneda(subtotal);

                totalRepuestos += subtotal;

            }

        });

        const totalServicios = serviciosOrden.reduce(
            (suma, servicio) => suma + Number(servicio.valor),
            0
        );

        document.getElementById("totalRepuestos").textContent =
            formatoMoneda(totalRepuestos);

        document.getElementById("totalServicios").textContent =
            formatoMoneda(totalServicios);

        document.getElementById("totalFactura").textContent =
            formatoMoneda(totalRepuestos + totalServicios);

        mensajeDetalle.hidden = filas.length > 0;

    }


    // ABRIR MODAL DE FACTURACIÓN

    btnFacturar.addEventListener("click", () => {

        modalFacturar.classList.add("activo");

    });


    // CERRAR MODAL

    function cerrarModalFacturar() {

        modalFacturar.classList.remove("activo");
        pagoSeleccionado = null;

    }

    btnCerrarFacturar.addEventListener("click", cerrarModalFacturar);

    btnCancelarFacturar.addEventListener("click", cerrarModalFacturar);


    // CONFIRMAR OPCIÓN DE FACTURACIÓN

    btnConfirmarFacturar.addEventListener("click", () => {

        const pago = estadoPagoFacturar.value;

        pagoSeleccionado = pago;

        modalFacturar.classList.remove("activo");

        formulario.requestSubmit();

    });


    // GUARDAR CAMBIOS

    formulario.addEventListener("submit", async (e) => {

        e.preventDefault();

        if (!selectorCliente.value) {
            alert("Debes seleccionar un cliente.");
            return;
        }

        const filas = Array.from(
            tablaDetalle.querySelectorAll("tr[data-tipo='repuesto']")
        );

        if (filas.some(fila => !fila.dataset.idRepuesto)) {
            alert(
                "Hay una línea de repuesto sin un código válido. " +
                "Complétala o elimínala."
            );
            return;
        }

        const detalles = [];

        for (const fila of filas) {

            const cantidad = Number(
                fila.querySelector(".cantidad").value
            );

            if (!Number.isInteger(cantidad) || cantidad < 1) {
                alert("Las cantidades deben ser números enteros mayores que cero.");
                return;
            }

            detalles.push({
                id_repuesto: fila.dataset.idRepuesto,
                cantidad: cantidad,
                valor: fila.querySelector(".valor").value
            });

        }

        if (!detalles.length && !selectorOrden.value) {
            alert(
                "Agrega al menos un repuesto o selecciona una orden."
            );
            return;
        }

        const datos = {

            id_cliente: selectorCliente.value,

            id_ordenservicio: selectorOrden.value || null,

            observaciones:
                document.getElementById("observaciones").value.trim(),

            detalles: detalles

        };

        // Evitar múltiples envíos
        btnGuardar.disabled = true;
        btnGuardar.textContent = "Guardando...";

        try {

            const respuesta = await fetch(
                urls.actualizar,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(datos)
                }
            );

            const resultado = await respuesta.json();

            if (!respuesta.ok || !resultado.ok) {
                throw new Error(
                    resultado.mensaje ||
                    "No fue posible actualizar la prefactura."
                );
            }

            // SI SE SELECCIONÓ FACTURAR DIRECTAMENTE

            if (pagoSeleccionado) {

                try {

                    const respuestaFactura = await fetch(
                        urls.confirmar,
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                pago: pagoSeleccionado
                            })
                        }
                    );

                    const resultadoFactura = await respuestaFactura.json();

                    if (!respuestaFactura.ok || !resultadoFactura.ok) {
                        throw new Error(resultadoFactura.mensaje);
                    }

                    alert(
                        `Factura generada correctamente: ${resultadoFactura.factura}`
                    );

                    window.location.href = urls.listado;

                    return;

                } catch (error) {

                    alert(
                        "Los cambios se guardaron correctamente, pero no fue posible " +
                        "generar la factura: " + error.message
                    );

                    window.location.href = urls.listado;

                    return;

                }

            }

            alert(resultado.mensaje);

            window.location.href = urls.listado;

        } catch (error) {

            alert(error.message);

            btnGuardar.disabled = false;
            btnGuardar.textContent = "Guardar cambios";

        }

    });


    // IMPRIMIR

    document.getElementById("imprimirFactura")
        .addEventListener("click", () => {
            window.print();
        });


    // INICIALIZAR PANTALLA CON LA INFORMACIÓN EXISTENTE

    mostrarCliente(
        {
            id_cliente: venta.id_cliente,
            nombre: venta.cliente,
            tipo_documento: venta.tipo_documento,
            documento: venta.documento,
            correo: venta.correo,
            telefono: venta.telefono
        },
        "Cliente actual de la prefactura."
    );

    cargarOrdenes();

    if (venta.id_ordenservicio) {

        selectorOrden.value = String(venta.id_ordenservicio);

        if (selectorOrden.value !== String(venta.id_ordenservicio)) {

            alert(
                "La orden de servicio asociada ya no pertenece al " +
                "cliente de la prefactura. Selecciona otra orden o " +
                "guarda sin orden."
            );

        }

    }

    actualizarMoto();

    repuestosFactura.forEach(linea => agregarFilaRepuesto(linea));

    calcularTotales();

    cargarServiciosOrden();

});

detalles.push