document.addEventListener("DOMContentLoaded", () => {

    // Datos enviados desde Flask
    const servicios = JSON.parse(
        document.getElementById("datosServicios").textContent
    );

    const mecanicos = JSON.parse(
        document.getElementById("datosMecanicos").textContent
    );

    // Elementos principales
    const tipoDocumento = document.getElementById("tipoDocumento");
    const documento = document.getElementById("documento");

    const seccionMoto = document.getElementById("seccionMoto");
    const formOrden = document.getElementById("formOrden");

    const datosCliente = document.getElementById("datosCliente");
    const datosMoto = document.getElementById("datosMoto");

    const selectMoto = document.getElementById("selectMoto");
    const btnContinuarOrden = document.getElementById("btnContinuarOrden");

    const tablaServicios = document.getElementById("tablaServicios");

    // Estado temporal de la creación
    let clienteActual = null;
    let motosActuales = [];

    // Formato de moneda
    const formatoMoneda = new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    });



    // FUNCIONES GENERALES

    function mostrarMensaje(elemento, mensaje, error = false) {
        elemento.textContent = mensaje;
        elemento.classList.toggle("mensaje-error", error);
        elemento.classList.toggle("mensaje-exito", !error && mensaje !== "");
    }


    abrirModal("modalCliente");
    abrirModal("modalMoto");

    cerrarModal("modalCliente");
    cerrarModal("modalMoto");


    document.querySelectorAll("[data-cerrar-modal]").forEach(boton => {
        boton.addEventListener("click", () => {
            cerrarModal(boton.dataset.cerrarModal);
        });
    });


    async function enviarJSON(url, datos) {
        const respuesta = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.error || "Ocurrió un error.");
        }

        return resultado;
    }


    function limpiarSeleccionCliente() {
        clienteActual = null;
        motosActuales = [];

        datosCliente.classList.add("oculto");
        seccionMoto.classList.add("oculto");
        formOrden.classList.add("oculto");

        datosMoto.classList.add("oculto");

        selectMoto.innerHTML = `
            <option value="">Selecciona una motocicleta</option>
        `;

        btnContinuarOrden.disabled = true;
    }


    // -------------------------
    // CONSULTAR CLIENTE
    // -------------------------

    document.getElementById("btnConsultarCliente").addEventListener("click", async () => {

        const tipo = tipoDocumento.value;
        const numero = documento.value.trim();

        if (!numero) {
            mostrarMensaje(
                document.getElementById("mensajeCliente"),
                "Ingresa el número de documento.",
                true
            );
            return;
        }

        limpiarSeleccionCliente();

        try {
            const resultado = await enviarJSON(
                window.ordenUrls.consultarCliente,
                {
                    tipo_documento: tipo,
                    documento: numero
                }
            );

            if (!resultado.existe) {

                // Preparar modal con el documento consultado
                document.getElementById("nuevoTipoDocumento").value = tipo;
                document.getElementById("nuevoDocumento").value = numero;

                abrirModal("modalCliente");

                mostrarMensaje(
                    document.getElementById("mensajeCliente"),
                    resultado.mensaje,
                    true
                );

                return;
            }

            cargarCliente(resultado.cliente, resultado.motos);

        } catch (error) {
            mostrarMensaje(
                document.getElementById("mensajeCliente"),
                error.message,
                true
            );
        }
    });


    function cargarCliente(cliente, motos) {

        clienteActual = cliente;
        motosActuales = motos;

        document.getElementById("clienteNombre").textContent = cliente.nombre;
        document.getElementById("clienteDocumento").textContent =
            `${cliente.tipo_documento} ${cliente.documento}`;
        document.getElementById("clienteCorreo").textContent = cliente.correo || "No registrado";
        document.getElementById("clienteTelefono").textContent = cliente.telefono || "No registrado";

        datosCliente.classList.remove("oculto");
        seccionMoto.classList.remove("oculto");

        selectMoto.innerHTML = `
            <option value="">Selecciona una motocicleta</option>
        `;

        motos.forEach(moto => {

            const opcion = document.createElement("option");

            opcion.value = moto.id_moto;
            opcion.textContent =
                `${moto.placa} - ${moto.marca} ${moto.modelo || ""}`;

            selectMoto.appendChild(opcion);
        });

        if (motos.length === 0) {
            mostrarMensaje(
                document.getElementById("mensajeCliente"),
                "Cliente encontrado. No tiene motocicletas registradas; registra una para continuar."
            );
            abrirModal("modalMoto");
        } else {
            mostrarMensaje(
                document.getElementById("mensajeCliente"),
                "Cliente encontrado correctamente."
            );
        }

        datosMoto.classList.add("oculto");
        btnContinuarOrden.disabled = true;
    }


    // -------------------------
    // REGISTRAR CLIENTE
    // -------------------------

    document.getElementById("formCliente").addEventListener("submit", async event => {

        event.preventDefault();

        const datos = {
            nombre: document.getElementById("nuevoNombre").value.trim(),
            tipo_documento: document.getElementById("nuevoTipoDocumento").value,
            documento: document.getElementById("nuevoDocumento").value.trim(),
            correo: document.getElementById("nuevoCorreo").value.trim(),
            telefono: document.getElementById("nuevoTelefono").value.trim()
        };

        try {
            const resultado = await enviarJSON(
                window.ordenUrls.registrarCliente,
                datos
            );

            cerrarModal("modalCliente");

            document.getElementById("tipoDocumento").value =
                resultado.cliente.tipo_documento;

            document.getElementById("documento").value =
                resultado.cliente.documento;

            document.getElementById("formCliente").reset();

            cargarCliente(resultado.cliente, resultado.motos);

            mostrarMensaje(
                document.getElementById("mensajeCliente"),
                resultado.mensaje
            );

            if (resultado.motos.length === 0) {
                abrirModal("modalMoto");
            }

        } catch (error) {
            mostrarMensaje(
                document.getElementById("mensajeModalCliente"),
                error.message,
                true
            );
        }
    });


    // -------------------------
    // SELECCIONAR MOTOCICLETA
    // -------------------------

    selectMoto.addEventListener("change", () => {

        const idMoto = Number(selectMoto.value);

        const moto = motosActuales.find(
            elemento => elemento.id_moto === idMoto
        );

        if (!moto) {
            datosMoto.classList.add("oculto");
            btnContinuarOrden.disabled = true;
            return;
        }

        document.getElementById("motoPlaca").textContent = moto.placa;
        document.getElementById("motoMarca").textContent = moto.marca;
        document.getElementById("motoModelo").textContent = moto.modelo || "No registrado";
        document.getElementById("motoAnio").textContent = moto.anio;
        document.getElementById("motoCilindraje").textContent = moto.cilindraje;
        document.getElementById("motoColor").textContent = moto.color || "No registrado";

        datosMoto.classList.remove("oculto");
        btnContinuarOrden.disabled = false;
    });


    // -------------------------
    // REGISTRAR MOTOCICLETA
    // -------------------------

    document.getElementById("btnAgregarMoto").addEventListener("click", () => {

        if (!clienteActual) {
            return;
        }

        abrirModal("modalMoto");
    });


    document.getElementById("formMoto").addEventListener("submit", async event => {

        event.preventDefault();

        const datos = {
            marca: document.getElementById("motoNuevaMarca").value.trim(),
            modelo: document.getElementById("motoNuevoModelo").value.trim(),
            anio: document.getElementById("motoNuevoAnio").value,
            placa: document.getElementById("motoNuevaPlaca").value.trim().toUpperCase(),
            cilindraje: document.getElementById("motoNuevoCilindraje").value,
            chasis: document.getElementById("motoNuevoChasis").value.trim(),
            color: document.getElementById("motoNuevoColor").value.trim(),
            propietario_id: clienteActual.id_cliente
        };

        try {
            await enviarJSON(window.ordenUrls.registrarMoto, datos);

            cerrarModal("modalMoto");
            document.getElementById("formMoto").reset();

            // Consultar nuevamente las motos del cliente
            const resultado = await enviarJSON(
                window.ordenUrls.consultarCliente,
                {
                    tipo_documento: clienteActual.tipo_documento,
                    documento: clienteActual.documento
                }
            );

            cargarCliente(resultado.cliente, resultado.motos);

            // Seleccionar automáticamente la moto recién registrada
            selectMoto.value = resultado.motos.find(
                moto => moto.placa === datos.placa
            )?.id_moto || "";

            selectMoto.dispatchEvent(new Event("change"));

            mostrarMensaje(
                document.getElementById("mensajeCliente"),
                "Motocicleta registrada correctamente."
            );

        } catch (error) {
            mostrarMensaje(
                document.getElementById("mensajeModalMoto"),
                error.message,
                true
            );
        }
    });


    // -------------------------
    // CONTINUAR A LA ORDEN
    // -------------------------

    btnContinuarOrden.addEventListener("click", () => {

        const moto = motosActuales.find(
            elemento => elemento.id_moto === Number(selectMoto.value)
        );

        if (!clienteActual || !moto) {
            return;
        }

        document.getElementById("resumenCliente").textContent =
            clienteActual.nombre;

        document.getElementById("resumenDocumento").textContent =
            `${clienteActual.tipo_documento} ${clienteActual.documento}`;

        document.getElementById("resumenMoto").textContent =
            `${moto.marca} ${moto.modelo || ""}`;

        document.getElementById("resumenPlaca").textContent =
            moto.placa;

        formOrden.classList.remove("oculto");

        // Agregar una fila inicial
        if (tablaServicios.children.length === 0) {
            agregarFilaServicio();
        }

        formOrden.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });


    document.getElementById("btnVolverSeleccion").addEventListener("click", () => {
        formOrden.classList.add("oculto");

        seccionMoto.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });


    // -------------------------
    // FILAS DE SERVICIOS
    // -------------------------

    function agregarFilaServicio() {

        const fila = document.createElement("tr");

        const opcionesServicios = servicios.map(servicio => `
            <option value="${servicio.id_servicio}">
                ${servicio.codigo} - ${servicio.nombre}
            </option>
        `).join("");

        const opcionesMecanicos = mecanicos.map(mecanico => `
            <option value="${mecanico.id_mecanico}">
                ${mecanico.nombre}
            </option>
        `).join("");

        fila.innerHTML = `
            <td>
                <select class="select-servicio" required>
                    <option value="">Seleccionar servicio</option>
                    ${opcionesServicios}
                </select>
            </td>

            <td>
                <select class="select-mecanico" required>
                    <option value="">Seleccionar mecánico</option>
                    ${opcionesMecanicos}
                </select>
            </td>

            <td><input type="number" class="input-valor-servicio" value="0" min="0" step="0.01" required>
            </td>

            <td>
                <button type="button" class="btn-eliminar-servicio">
                    Eliminar
                </button>
            </td>
        `;

        tablaServicios.appendChild(fila);

        fila.querySelector(".select-servicio").addEventListener("change", () => {
            actualizarValorFila(fila);
        });

        fila.querySelector(".input-valor-servicio").addEventListener("input", () => {
            actualizarTotal();
        });

        fila.querySelector(".btn-eliminar-servicio").addEventListener("click", () => {
            fila.remove();
            actualizarTotal();
        });

        actualizarTotal();
    }


    function actualizarValorFila(fila) {

        const idServicio = Number(
            fila.querySelector(".select-servicio").value
        );

        const servicio = servicios.find(
            elemento => elemento.id_servicio === idServicio
        );

        const inputValor = fila.querySelector(".input-valor-servicio");

        // Cargar el valor predeterminado del catálogo
        inputValor.value = servicio
            ? Number(servicio.valor).toFixed(2)
            : "0";

        actualizarTotal();
    }


    function actualizarTotal() {

        let total = 0;

        tablaServicios.querySelectorAll("tr").forEach(fila => {

            const inputValor = fila.querySelector(".input-valor-servicio");
            const valor = Number(inputValor.value);

            if (inputValor.value !== "" && Number.isFinite(valor) && valor >= 0) {
                total += valor;
            }
        });

        document.getElementById("totalServicios").textContent =
            formatoMoneda.format(total);

        const mensaje = document.getElementById("mensajeServicios");

        mensaje.textContent = tablaServicios.children.length
            ? ""
            : "Agrega los servicios que requiere la motocicleta.";
    }


    document.getElementById("btnAgregarServicio").addEventListener("click", () => {
        agregarFilaServicio();
    });


    // -------------------------
    // GUARDAR ORDEN
    // -------------------------

    formOrden.addEventListener("submit", async event => {

        event.preventDefault();

        const moto = motosActuales.find(
            elemento => elemento.id_moto === Number(selectMoto.value)
        );

        const filas = [...tablaServicios.querySelectorAll("tr")];

        if (!moto || !clienteActual) {
            alert("Debes identificar el cliente y seleccionar una motocicleta.");
            return;
        }

        if (!filas.length) {
            alert("Agrega al menos un servicio.");
            return;
        }

        const detalles = filas.map(fila => ({
            id_servicio: fila.querySelector(".select-servicio").value,
            id_mecanico: fila.querySelector(".select-mecanico").value,
            valor: fila.querySelector(".input-valor-servicio").value
        }));

        const valorInvalido = filas.some(fila => {

            const input = fila.querySelector(".input-valor-servicio");

            return input.value === "" ||
                !Number.isFinite(Number(input.value)) ||
                Number(input.value) < 0;
        });

        if (valorInvalido) {
            alert("Verifica que todos los servicios tengan un valor válido igual o superior a cero.");
            return;
        }

        const incompleto = detalles.some(
            detalle => !detalle.id_servicio || !detalle.id_mecanico
        );

        if (incompleto) {
            alert("Selecciona un servicio y un mecánico en cada fila.");
            return;
        }

        const tipo = document.getElementById("tipoOrden").value;

        if (!tipo) {
            alert("Selecciona el tipo de orden.");
            return;
        }

        const datos = {
            id_cliente: clienteActual.id_cliente,
            id_moto: moto.id_moto,
            tipo: tipo,
            observaciones: document.getElementById("observaciones").value.trim(),
            detalles: detalles
        };

        const botonGuardar = document.getElementById("btnGuardarOrden");
        botonGuardar.disabled = true;
        botonGuardar.textContent = "Guardando...";

        try {
            const resultado = await enviarJSON(
                window.ordenUrls.registrarOrden,
                datos
            );

            alert(
                `Orden registrada correctamente.\nNúmero de orden: ${resultado.numero_orden}`
            );

            window.location.href = window.ordenUrls.listadoOrdenes;

        } catch (error) {
            alert(error.message);

        } finally {
            botonGuardar.disabled = false;
            botonGuardar.textContent = "Guardar orden";
        }
    });

});