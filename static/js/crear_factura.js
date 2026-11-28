
document.addEventListener("DOMContentLoaded", () => {

    const formulario = document.getElementById("formFactura");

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

    let serviciosOrden = [];

    const btnGuardarPrefactura = formulario.querySelector(
        'button[type="submit"]'
    );

    btnGuardarPrefactura.addEventListener("click", () => {
        pagoSeleccionado = null;
    });


    // FECHA ACTUAL

    document.getElementById("fechaFactura").value =
        new Date().toISOString().split("T")[0];


    // FUNCIONES GENERALES

    function formatoMoneda(valor) {

        return new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            maximumFractionDigits: 2
        }).format(Number(valor) || 0);

    }


    // GESTIÓN DE CLIENTES

    function mostrarCliente(cliente) {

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
            "Cliente encontrado correctamente.";
    }


    function limpiarCliente() {

        selectorCliente.value = "";

        document.getElementById("nombreCliente").value = "";
        document.getElementById("correoCliente").value = "";
        document.getElementById("telefonoCliente").value = "";

        datosClienteEncontrado.hidden = true;
        botonRegistrarCliente.hidden = true;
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
                "/facturas/api/buscar-cliente",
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

            const cliente = resultado.cliente;

            mostrarCliente(cliente);

        } catch (error) {

            alert(error.message);

        }

    });


    // MODAL DE REGISTRO

    function abrirModal() {

        formularioCliente.reset();

        formularioCliente.elements["tipo_documento"].value =
            tipoDocumentoCliente.value;

        formularioCliente.elements["documento"].value =
            numeroDocumentoCliente.value.trim();

        modalCliente.classList.add("activo");
    }


    function cerrarModal() {

        modalCliente.classList.remove("activo");
        formularioCliente.reset();
    }


    botonRegistrarCliente.addEventListener("click", abrirModal);

    document.getElementById("cerrarModalCliente")
        .addEventListener("click", cerrarModal);

    document.getElementById("cancelarModalCliente")
        .addEventListener("click", cerrarModal);


    formularioCliente.addEventListener("submit", async (e) => {

        e.preventDefault();

        const datos = Object.fromEntries(
            new FormData(formularioCliente).entries()
        );

        try {

            const respuesta = await fetch(
                "/facturas/api/clientes",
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

            cerrarModal();

            alert("Cliente registrado correctamente.");

        } catch (error) {

            alert(error.message);

        }

    });



    // ORDEN DE SERVICIO

    selectorOrden.addEventListener("change", async () => {

        const opcion = selectorOrden.selectedOptions[0];
        const idOrden = selectorOrden.value;

        serviciosOrden = [];

        document.getElementById("motocicleta").value =
            opcion.dataset.moto || "";

        if (!idOrden) {

            actualizarTablaServicios();
            calcularTotales();

            return;
        }

        try {

            const respuesta = await fetch(
                `/facturas/api/orden/${idOrden}/servicios`
            );

            const resultado = await respuesta.json();

            if (!respuesta.ok || !resultado.ok) {
                throw new Error(resultado.mensaje);
            }

            serviciosOrden = resultado.servicios;

            actualizarTablaServicios();
            calcularTotales();

        } catch (error) {

            alert(error.message);

        }

    });




    // AGREGAR REPUESTOS

    document.getElementById("agregarRepuesto")
        .addEventListener("click", () => {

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
                        value="1"
                        disabled
                    >
                </td>

                <td>
                    <input
                        type="number"
                        class="valor"
                        min="0"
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
            const campoValor = fila.querySelector(".valor");

            let repuestoSeleccionado = null;

            // BUSCAR REPUESTO POR CÓDIGO

            campoCodigo.addEventListener("change", () => {

                const codigo = campoCodigo.value.trim().toLowerCase();

                const opcion = Array.from(catalogo.options).find(
                    op => op.dataset.codigo.toLowerCase() === codigo
                );

                if (!opcion) {

                    repuestoSeleccionado = null;

                    fila.removeAttribute("data-id-repuesto");

                    fila.querySelector(".descripcion-repuesto")
                        .textContent = "Repuesto no encontrado";

                    campoCantidad.disabled = true;
                    campoValor.value = "";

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

                    alert("Este repuesto ya está agregado.");

                    fila.remove();
                    calcularTotales();

                    return;
                }

                repuestoSeleccionado = opcion;

                fila.dataset.idRepuesto = opcion.value;

                fila.querySelector(".descripcion-repuesto")
                    .textContent = opcion.dataset.nombre;

                // CARGAR VALOR INICIAL, PERO PERMITIR MODIFICARLO

                campoValor.value = opcion.dataset.valor;

                campoCantidad.disabled = false;
                campoCantidad.max = opcion.dataset.stock;
                campoCantidad.value = 1;

                calcularTotales();

            });

            // CAMBIAR CANTIDAD

            campoCantidad.addEventListener("input", () => {

                if (!repuestoSeleccionado) return;

                if (Number(campoCantidad.value) < 1) {
                    campoCantidad.value = 1;
                }

                if (
                    Number(campoCantidad.value) >
                    Number(repuestoSeleccionado.dataset.stock)
                ) {
                    campoCantidad.value =
                        repuestoSeleccionado.dataset.stock;

                    alert("La cantidad supera el stock disponible.");
                }

                calcularTotales();

            });

            // MODIFICAR VALOR UNITARIO

            campoValor.addEventListener("input", calcularTotales);

            // ELIMINAR FILA

            fila.querySelector(".btn-quitar").addEventListener(
                "click", () => {

                    fila.remove();
                    calcularTotales();

                }
            );

            calcularTotales();

            campoCodigo.focus();

        });



    // SERVICIOS DE LA ORDEN

    function actualizarTablaServicios() {

        tablaDetalle.querySelectorAll(
            "tr[data-tipo='servicio']"
        ).forEach(fila => fila.remove());

        serviciosOrden.forEach(servicio => {

            const fila = document.createElement("tr");

            fila.dataset.tipo = "servicio";

            fila.innerHTML = `
                <td class="numero-linea"></td>

                <td>Servicio</td>

                <td>${servicio.codigo}</td>

                <td>
                    ${servicio.servicio}
                    <small> - ${servicio.mecanico}</small>
                </td>

                <td>1</td>

                <td>${formatoMoneda(servicio.valor)}</td>

                <td class="subtotal">
                    ${formatoMoneda(servicio.valor)}
                </td>

                <td></td>
            `;

            tablaDetalle.appendChild(fila);

        });

        calcularTotales();

    }


    // CÁLCULO DE TOTALES

    function calcularTotales() {

        let totalRepuestos = 0;
        let totalServicios = 0;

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

                const subtotal = cantidad * valor;

                fila.querySelector(".subtotal").textContent =
                    formatoMoneda(subtotal);

                totalRepuestos += subtotal;

            }

            if (fila.dataset.tipo === "servicio") {

                const servicio = serviciosOrden.find(
                    s => s.codigo === fila.children[2].textContent
                );

                if (servicio) {
                    totalServicios += Number(servicio.valor);
                }

            }

        });

        document.getElementById("totalRepuestos").textContent =
            formatoMoneda(totalRepuestos);

        document.getElementById("totalServicios").textContent =
            formatoMoneda(totalServicios);

        document.getElementById("totalFactura").textContent =
            formatoMoneda(totalRepuestos + totalServicios);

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

    // GUARDAR PREFACTURA

    formulario.addEventListener("submit", async (e) => {

        e.preventDefault();

        if (!selectorCliente.value) {
            alert("Debes seleccionar un cliente.");
            return;
        }

        if (!document.getElementById("vendedor").value) {
            alert("Debes seleccionar un vendedor.");
            return;
        }

        const detalles = [];

        tablaDetalle.querySelectorAll(
            "tr[data-tipo='repuesto']"
        ).forEach(fila => {

            if (!fila.dataset.idRepuesto) {
                throw new Error(
                    "Hay una línea de repuesto sin un código válido."
                );
            }

            detalles.push({
                id_repuesto: fila.dataset.idRepuesto,
                cantidad: fila.querySelector(".cantidad").value,
                valor: fila.querySelector(".valor").value
            });

        });

        if (!detalles.length && !selectorOrden.value) {
            alert(
                "Agrega al menos un repuesto o selecciona una orden."
            );
            return;
        }

        const datos = {

            id_cliente: selectorCliente.value,

            id_vendedor:
                document.getElementById("vendedor").value,

            id_ordenservicio:
                selectorOrden.value || null,

            observaciones:
                document.getElementById("observaciones").value,

            detalles: detalles

        };

        try {

            const respuesta = await fetch(
                "/facturas/api/guardar",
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

            // SI SE SELECCIONÓ FACTURAR DIRECTAMENTE

            if (pagoSeleccionado) {

                try {

                    const respuestaFactura = await fetch(
                        `/facturas/api/confirmar/${resultado.id_venta}`,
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

                    window.location.href = "/facturas/";

                    return;

                } catch (error) {

                    alert(
                        "La prefactura se guardó correctamente, pero no fue posible " +
                        "generar la factura: " + error.message
                    );

                    window.location.href = "/facturas/";

                    return;

                }

            }

            alert(resultado.mensaje);

            window.location.href = "/facturas/";

        } catch (error) {

            alert(error.message);

        }

    });


    // IMPRIMIR

    document.getElementById("imprimirFactura")
        .addEventListener("click", () => {
            window.print();
        });

});

