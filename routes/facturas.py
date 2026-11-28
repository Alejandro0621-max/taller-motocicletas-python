from flask import Blueprint, render_template, request, jsonify, current_app

from data.facturas import consultar_catalogos_factura,  consultar_ordenes_disponibles,  consultar_servicios_factura, registrar_prefactura, actualizar_prefactura, consultar_facturas, consultar_factura_detalle, confirmar_factura, anular_factura, marcar_factura_pagada

from data.clientes import registrar_cliente, consultar_cliente_documento


facturas_bp = Blueprint(
    "facturas",
    __name__,
    url_prefix="/facturas"
)


@facturas_bp.route("/")
def listar_facturas():

    facturas = consultar_facturas()

    return render_template(
        "facturas.html",
        facturas=facturas
    )


@facturas_bp.route("/crear")
def crear_factura():

    catalogos = consultar_catalogos_factura()
    ordenes = consultar_ordenes_disponibles()

    return render_template(
        "crear_factura.html",
        clientes=catalogos["clientes"],
        vendedores=catalogos["vendedores"],
        repuestos=catalogos["repuestos"],
        ordenes=ordenes
    )


# EDITAR PREFACTURA

@facturas_bp.route("/editar/<int:id_venta>")
def editar_factura(id_venta):

    detalle = consultar_factura_detalle(id_venta)

    if detalle is None:
        return "Factura no encontrada.", 404

    venta = detalle["venta"]

    # Solo las prefacturas son editables.
    if venta["estado"] != "prefactura":
        return (
            "Solo se pueden editar prefacturas. Las facturas "
            "confirmadas y anuladas son únicamente de consulta.",
            403
        )

    catalogos = consultar_catalogos_factura(id_venta)

    # Órdenes sin venta asociada, más la orden de esta prefactura.
    ordenes = consultar_ordenes_disponibles(id_venta)

    return render_template(
        "editar_factura.html",
        venta=venta,
        repuestos_factura=detalle["repuestos"],
        repuestos=catalogos["repuestos"],
        ordenes=ordenes
    )


@facturas_bp.route("/api/clientes", methods=["POST"])
def crear_cliente():

    try:
        datos = request.get_json()

        if not datos:
            raise ValueError("No se recibieron los datos.")

        campos = [
            "nombre",
            "tipo_documento",
            "documento",
            "correo"
        ]

        for campo in campos:
            if not datos.get(campo):
                raise ValueError(
                    f"El campo {campo} es obligatorio."
                )

        id_cliente = registrar_cliente(
            datos["nombre"],
            datos["tipo_documento"],
            datos["documento"],
            datos["correo"],
            datos.get("telefono")
        )

        return jsonify({
            "ok": True,
            "id_cliente": id_cliente,
            "nombre": datos["nombre"],
            "tipo_documento": datos["tipo_documento"],
            "documento": datos["documento"]
        })

    except Exception as error:

        return jsonify({
            "ok": False,
            "mensaje": str(error)
        }), 400


@facturas_bp.route("/api/buscar-cliente", methods=["POST"])
def buscar_cliente():

    try:
        datos = request.get_json()

        tipo_documento = datos.get("tipo_documento")
        documento = datos.get("documento")

        if not tipo_documento or not documento:
            raise ValueError(
                "Debes ingresar el tipo y número de documento."
            )

        cliente = consultar_cliente_documento(
            tipo_documento,
            documento
        )

        if cliente is None:
            return jsonify({
                "ok": False,
                "existe": False,
                "mensaje": "No se encontró ningún cliente."
            })

        return jsonify({
            "ok": True,
            "existe": True,
            "cliente": cliente
        })

    except Exception as error:

        return jsonify({
            "ok": False,
            "mensaje": str(error)
        }), 400


@facturas_bp.route(
    "/api/orden/<int:id_ordenservicio>/servicios"
)
def obtener_servicios_orden(id_ordenservicio):

    try:
        servicios = consultar_servicios_factura(
            id_ordenservicio
        )

        return jsonify({
            "ok": True,
            "servicios": servicios
        })

    except Exception as error:

        return jsonify({
            "ok": False,
            "mensaje": str(error)
        }), 400


@facturas_bp.route("/api/guardar", methods=["POST"])
def guardar_prefactura():

    try:
        datos = request.get_json()

        if not datos:
            raise ValueError("No se recibieron los datos.")

        id_venta = registrar_prefactura(datos)

        return jsonify({
            "ok": True,
            "id_venta": id_venta,
            "mensaje": "Prefactura guardada correctamente."
        })

    except Exception as error:

        return jsonify({
            "ok": False,
            "mensaje": str(error)
        }), 400


@facturas_bp.route("/api/actualizar/<int:id_venta>", methods=["POST"])
def actualizar_venta(id_venta):

    try:
        datos = request.get_json(silent=True)

        if not datos:
            raise ValueError("No se recibieron los datos.")

        actualizar_prefactura(id_venta, datos)

        return jsonify({
            "ok": True,
            "id_venta": id_venta,
            "mensaje": "Prefactura actualizada correctamente."
        })

    except ValueError as error:

        return jsonify({
            "ok": False,
            "mensaje": str(error)
        }), 400

    except Exception:

        current_app.logger.exception(
            "Error al actualizar la prefactura %s", id_venta
        )

        return jsonify({
            "ok": False,
            "mensaje": "No fue posible actualizar la prefactura."
        }), 500


@facturas_bp.route("/api/confirmar/<int:id_venta>", methods=["POST"])
def confirmar_venta(id_venta):

    try:
        datos = request.get_json() or {}

        numero = confirmar_factura(
            id_venta,
            datos.get("pago")
        )

        return jsonify({
            "ok": True,
            "factura": numero,
            "mensaje": "Factura generada correctamente."
        })

    except Exception as error:

        return jsonify({
            "ok": False,
            "mensaje": str(error)
        }), 400


@facturas_bp.route("/api/anular/<int:id_venta>", methods=["POST"])
def anular_venta(id_venta):

    try:
        anular_factura(id_venta)

        return jsonify({
            "ok": True,
            "mensaje": "Venta anulada correctamente."
        })

    except Exception as error:

        return jsonify({
            "ok": False,
            "mensaje": str(error)
        }), 400


# MARCAR FACTURA COMO PAGADA

@facturas_bp.route("/api/pagar/<int:id_venta>", methods=["POST"])
def pagar_factura(id_venta):

    try:

        marcar_factura_pagada(id_venta)

        return jsonify({
            "ok": True,
            "mensaje": "Factura marcada como pagada correctamente."
        })

    except ValueError as error:

        return jsonify({
            "ok": False,
            "mensaje": str(error)
        }), 400

    except Exception:

        current_app.logger.exception(
            "Error al marcar como pagada la factura %s",
            id_venta
        )

        return jsonify({
            "ok": False,
            "mensaje": "No fue posible actualizar el estado del pago."
        }), 500


@facturas_bp.route("/<int:id_venta>")
def ver_factura(id_venta):

    detalle = consultar_factura_detalle(id_venta)

    if detalle is None:
        return "Factura no encontrada", 404

    return render_template(
        "detalle_factura.html",
        detalle=detalle
    )


# DETALLE PARA EL MODAL "VER" DEL LISTADO

@facturas_bp.route("/api/detalle/<int:id_venta>")
def obtener_detalle_factura(id_venta):

    try:
        detalle = consultar_factura_detalle(id_venta)

        if detalle is None:
            return jsonify({
                "ok": False,
                "mensaje": "Factura no encontrada."
            }), 404

        venta = detalle["venta"]

        repuestos = [
            {
                "codigo": repuesto["codigo"],
                "nombre": repuesto["nombre"],
                "cantidad": int(repuesto["cantidad"]),
                "valor": float(repuesto["valor"]),
                "subtotal": float(repuesto["subtotal"])
            }
            for repuesto in detalle["repuestos"]
        ]

        servicios = [
            {
                "codigo": servicio["codigo"],
                "servicio": servicio["servicio"],
                "mecanico": servicio["mecanico"],
                "valor": float(servicio["valor"])
            }
            for servicio in detalle["servicios"]
        ]

        total_repuestos = sum(
            (repuesto["subtotal"] for repuesto in repuestos),
            start=0
        )

        total_servicios = sum(
            (servicio["valor"] for servicio in servicios),
            start=0
        )

        id_orden = venta["id_ordenservicio"]

        return jsonify({
            "ok": True,
            "venta": {
                "id_venta": venta["id_venta"],
                "documento": (
                    venta["factura"]
                    or f"PREF-{venta['id_venta']:06d}"
                ),
                "estado": venta["estado"],
                "fecha": (
                    venta["fecha"].strftime("%d/%m/%Y %H:%M")
                    if venta["fecha"] else ""
                ),
                "pago": venta["pago"],
                "cliente": venta["cliente"],
                "identificacion": (
                    f"{venta['tipo_documento']} {venta['documento']}"
                ),
                "correo": venta["correo"] or "",
                "telefono": venta["telefono"] or "",
                "vendedor": venta["vendedor"],
                "orden": (
                    f"OS-{id_orden:06d}" if id_orden else None
                ),
                "observaciones": venta["observaciones"] or "",
                "total": float(venta["total"])
            },
            "repuestos": repuestos,
            "servicios": servicios,
            "total_repuestos": float(total_repuestos),
            "total_servicios": float(total_servicios)
        })

    except Exception as error:

        return jsonify({
            "ok": False,
            "mensaje": str(error)
        }), 400
