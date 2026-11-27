
document.addEventListener("DOMContentLoaded", () => {

    // DATOS ENVIADOS DESDE FLASK

    const orden = JSON.parse(
        document.getElementById("datosOrden").textContent
    );

    const detalles = JSON.parse(
        document.getElementById("datosDetalles").textContent
    );

    const servicios = JSON.parse(
        document.getElementById("datosServicios").textContent
    );

    const mecanicos = JSON.parse(
        document.getElementById("datosMecanicos").textContent
    );


    // ELEMENTOS DEL DOCUMENTO

    const formEditarOrden = document.getElementById("formEditarOrden");

    const tablaServicios = document.getElementById("tablaServicios");

    const btnAgregarServicio = document.getElementById("btnAgregarServicio");

    const btnGuardarCambios = document.getElementById("btnGuardarCambios");

    const selectEstado = document.getElementById("estadoOrden");

    const selectTipo = document.getElementById("tipoOrden");

    const observaciones = document.getElementById("observaciones");


    // CONFIGURACIÓN

    const formatoMoneda = new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    });

    // Los estados que permiten modificar servicios
    // y observaciones.
    const estadosEditables = [
        "Ingresada",
        "En revision",
        "Pausa"
    ];

    const estadoActual = normalizarTexto(orden.estado);

    const permiteEditarDetalles = estadosEditables.some(
        estado => normalizarTexto(estado) === estadoActual
    );


    // FUNCIONES GENERALES

    function normalizarTexto(texto) {
        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();
    }


    function escaparHTML(texto) {
        return String(texto ?? "").replace(/[&<>"']/g, caracter => {
            const caracteres = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return caracteres[caracter];
        });
    }


    // OPCIONES DE SERVICIOS

    function obtenerOpcionesServicios(idSeleccionado = "") {

        return servicios.map(servicio => {

            const seleccionado =
                String(servicio.id_servicio) === String(idSeleccionado);

            return `
                <option
                    value="${escaparHTML(servicio.id_servicio)}"
                    ${seleccionado ? "selected" : ""}
                >
                    ${escaparHTML(servicio.codigo)} -
                    ${escaparHTML(servicio.nombre)}
                </option>
            `;

        }).join("");
    }


    // OPCIONES DE MECÁNICOS

    function obtenerOpcionesMecanicos(
        idSeleccionado = "",
        nombreActual = ""
    ) {

        const mecanicosDisponibles = [...mecanicos];

        // Si el mecánico asignado ya no está activo,
        // lo agregamos para conservar la información actual.
        const mecanicoExiste = mecanicosDisponibles.some(
            mecanico =>
                String(mecanico.id_mecanico) === String(idSeleccionado)
        );

        if (idSeleccionado && !mecanicoExiste) {

            mecanicosDisponibles.push({
                id_mecanico: idSeleccionado,
                nombre: `${nombreActual} (asignación actual)`
            });

        }

        return mecanicosDisponibles.map(mecanico => {

            const seleccionado =
                String(mecanico.id_mecanico) === String(idSeleccionado);

            return `
                <option
                    value="${escaparHTML(mecanico.id_mecanico)}"
                    ${seleccionado ? "selected" : ""}
                >
                    ${escaparHTML(mecanico.nombre)}
                </option>
            `;

        }).join("");
    }


    // CREAR FILA DE SERVICIO

    function agregarFilaServicio(detalle = null) {

        const fila = document.createElement("tr");

        const idServicio = detalle
            ? detalle.id_servicio
            : "";

        const idMecanico = detalle
            ? detalle.id_mecanico
            : "";

        const nombreMecanico = detalle
            ? detalle.mecanico
            : "";

        const valor = detalle
            ? Number(detalle.valor).toFixed(2)
            : "0.00";


        fila.innerHTML = `

            <td class="numero-linea"></td>

            <td>
                <select class="select-servicio" required>
                    <option value="">Seleccionar servicio</option>
                    ${obtenerOpcionesServicios(idServicio)}
                </select>
            </td>

            <td>
                <select class="select-mecanico" required>
                    <option value="">Seleccionar mecánico</option>
                    ${obtenerOpcionesMecanicos(
            idMecanico,
            nombreMecanico
        )}
                </select>
            </td>

            <td>
                <input
                    type="number"
                    class="input-valor-servicio"
                    value="${escaparHTML(valor)}"
                    min="0"
                    step="0.01"
                    required
                >
            </td>

            <td>
                <button
                    type="button"
                    class="btn-eliminar-servicio"
                >
                    Eliminar
                </button>
            </td>

        `;


        tablaServicios.appendChild(fila);


        // Actualizar valor predeterminado cuando se
        // selecciona otro servicio.
        fila.querySelector(".select-servicio").addEventListener(
            "change",
            () => actualizarValorFila(fila)
        );


        // Actualizar total cuando cambia el valor.
        fila.querySelector(".input-valor-servicio").addEventListener(
            "input",
            actualizarTotal
        );


        // Eliminar fila.
        fila.querySelector(".btn-eliminar-servicio").addEventListener(
            "click",
            () => {

                fila.remove();

                actualizarNumeracion();
                actualizarTotal();

            }
        );


        actualizarNumeracion();
        actualizarTotal();


        // Aplicar restricciones según el estado.
        if (!permiteEditarDetalles) {
            bloquearFila(fila);
        }

    }


    // CARGAR VALOR PREDETERMINADO DEL SERVICIO

    function actualizarValorFila(fila) {

        const idServicio = fila.querySelector(
            ".select-servicio"
        ).value;

        const servicio = servicios.find(
            elemento =>
                String(elemento.id_servicio) === String(idServicio)
        );

        const inputValor = fila.querySelector(
            ".input-valor-servicio"
        );

        inputValor.value = servicio
            ? Number(servicio.valor).toFixed(2)
            : "0.00";

        actualizarTotal();
    }


    // NUMERACIÓN DE FILAS

    function actualizarNumeracion() {

        tablaServicios.querySelectorAll("tr").forEach(
            (fila, indice) => {

                fila.querySelector(".numero-linea").textContent =
                    indice + 1;

            }
        );

    }


    // CALCULAR TOTAL

    function actualizarTotal() {

        let total = 0;

        tablaServicios.querySelectorAll("tr").forEach(fila => {

            const input = fila.querySelector(
                ".input-valor-servicio"
            );

            const valor = Number(input.value);

            if (
                input.value !== "" &&
                Number.isFinite(valor) &&
                valor >= 0
            ) {
                total += valor;
            }

        });

        document.getElementById("totalServicios").textContent =
            formatoMoneda.format(total);


        const mensaje = document.getElementById("mensajeServicios");

        mensaje.textContent = tablaServicios.children.length
            ? ""
            : "No hay servicios registrados en esta orden.";

    }


    // BLOQUEAR FILA

    function bloquearFila(fila) {

        fila.querySelector(".select-servicio").disabled = true;

        fila.querySelector(".select-mecanico").disabled = true;

        fila.querySelector(".input-valor-servicio").disabled = true;

        fila.querySelector(".btn-eliminar-servicio").disabled = true;

    }


    // APLICAR RESTRICCIONES SEGÚN ESTADO

    function aplicarRestricciones() {

        if (permiteEditarDetalles) {

            btnAgregarServicio.disabled = false;

            selectTipo.disabled = false;

            observaciones.disabled = false;

        } else {

            btnAgregarServicio.disabled = true;

            selectTipo.disabled = true;

            observaciones.disabled = true;

            tablaServicios.querySelectorAll("tr").forEach(fila => {
                bloquearFila(fila);
            });

        }

        // El estado siempre puede modificarse.
        selectEstado.disabled = false;

    }


    // CARGAR DETALLES EXISTENTES

    function cargarDetalles() {

        tablaServicios.innerHTML = "";

        if (detalles.length === 0) {

            if (permiteEditarDetalles) {
                agregarFilaServicio();
            }

            actualizarTotal();

            return;
        }

        detalles.forEach(detalle => {
            agregarFilaServicio(detalle);
        });

        aplicarRestricciones();

    }


    // AGREGAR SERVICIO

    btnAgregarServicio.addEventListener("click", () => {

        if (!permiteEditarDetalles) {
            return;
        }

        agregarFilaServicio();

    });


    // GUARDAR CAMBIOS

    formEditarOrden.addEventListener("submit", async event => {

        event.preventDefault();

        // Validar campos HTML.
        if (!formEditarOrden.reportValidity()) {
            return;
        }

        const datos = {
            estado: selectEstado.value
        };

        // Solo enviar los campos de edición cuando el estado
        // original de la orden permite modificar sus detalles.
        if (permiteEditarDetalles) {

            const filas = tablaServicios.querySelectorAll("tr");

            if (filas.length === 0) {
                alert("Agrega al menos un servicio a la orden.");
                return;
            }

            const detallesActualizados = [];

            for (const fila of filas) {

                const idServicio = fila.querySelector(
                    ".select-servicio"
                ).value;

                const idMecanico = fila.querySelector(
                    ".select-mecanico"
                ).value;

                const valor = fila.querySelector(
                    ".input-valor-servicio"
                ).value;

                if (!idServicio || !idMecanico || valor === "") {
                    alert("Completa todos los datos de los servicios.");
                    return;
                }

                const valorNumerico = Number(valor);

                if (
                    !Number.isFinite(valorNumerico) ||
                    valorNumerico < 0
                ) {
                    alert("Ingresa valores válidos para los servicios.");
                    return;
                }

                detallesActualizados.push({
                    id_servicio: idServicio,
                    id_mecanico: idMecanico,
                    valor: valor
                });

            }

            datos.tipo = selectTipo.value;

            datos.observaciones = observaciones.value.trim();

            datos.detalles = detallesActualizados;

        }

        // Evitar múltiples envíos.
        btnGuardarCambios.disabled = true;
        btnGuardarCambios.textContent = "Guardando...";

        try {

            const respuesta = await fetch(
                window.editarOrdenUrls.actualizar,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(datos)
                }
            );

            const resultado = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    resultado.error || "No fue posible actualizar la orden."
                );
            }

            alert(resultado.mensaje);

            // Regresar al listado después de guardar.
            window.location.href =
                window.editarOrdenUrls.listadoOrdenes;

        } catch (error) {

            console.error("Error al actualizar la orden:", error);

            alert(error.message);

            btnGuardarCambios.disabled = false;
            btnGuardarCambios.textContent = "Guardar cambios";

        }

    });


    // INICIALIZAR PANTALLA

    cargarDetalles();

    aplicarRestricciones();

    actualizarNumeracion();

    actualizarTotal();

});

