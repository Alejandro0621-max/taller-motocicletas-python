from flask import Blueprint, render_template, jsonify, request
from data.clientes import (consultar_cliente_documento, registrar_cliente)
from data.motos import (consultar_motos_propietario, registrar_moto)
from data.servicios import consultar_servicios
from data.mecanicos import consultar_mecanicos_activos
from data.ordenes import (consultar_ordenes, consultar_orden_id, consultar_detalle_orden, consultar_orden_edicion, registrar_orden, actualizar_orden)


ordenes_bp = Blueprint('ordenes', __name__)


# LISTADO DE ÓRDENES

@ordenes_bp.route('/')
def orden_servicio():

    ordenes = consultar_ordenes()

    return render_template(
        'orden_servicio.html',
        ordenes=ordenes
    )


# CREAR ORDEN

@ordenes_bp.route('/crear_orden')
def crear_orden():

    servicios = consultar_servicios()
    mecanicos = consultar_mecanicos_activos()

    return render_template(
        'crear_orden.html',
        servicios=servicios,
        mecanicos=mecanicos
    )


# EDITAR ORDEN

@ordenes_bp.route('/editar_orden/<int:id_ordenservicio>')
def editar_orden(id_ordenservicio):

    datos = consultar_orden_edicion(id_ordenservicio)

    if datos is None:
        return "La orden solicitada no existe.", 404

    servicios = consultar_servicios()
    mecanicos = consultar_mecanicos_activos()

    return render_template(
        'editar_orden.html',
        orden=datos["orden"],
        detalles=datos["detalles"],
        servicios=servicios,
        mecanicos=mecanicos
    )


# CONSULTAR CLIENTE POR DOCUMENTO

@ordenes_bp.route('/api/clientes/consultar', methods=['POST'])
def api_consultar_cliente():

    datos = request.get_json(silent=True) or {}

    tipo_documento = datos.get(
        'tipo_documento', ''
    ).strip()

    documento = datos.get(
        'documento', ''
    ).strip()

    if not tipo_documento or not documento:
        return jsonify({
            "error": "Debes ingresar el tipo y número de documento."
        }), 400

    cliente = consultar_cliente_documento(
        tipo_documento,
        documento
    )

    if cliente is None:
        return jsonify({
            "existe": False,
            "mensaje": "No encontramos un cliente con esos datos."
        }), 200

    motos = consultar_motos_propietario(
        cliente["id_cliente"]
    )

    return jsonify({
        "existe": True,
        "cliente": cliente,
        "motos": motos
    })


# REGISTRAR CLIENTE DESDE EL MODAL

@ordenes_bp.route('/api/clientes/registrar', methods=['POST'])
def api_registrar_cliente():

    datos = request.get_json(silent=True) or {}

    campos = [
        datos.get("nombre", "").strip(),
        datos.get("tipo_documento", "").strip(),
        datos.get("documento", "").strip(),
        datos.get("correo", "").strip(),
        datos.get("telefono", "").strip()
    ]

    if not all(campos[:4]):
        return jsonify({
            "error": "Completa los campos obligatorios del cliente."
        }), 400

    try:
        registrar_cliente(*campos)

        cliente = consultar_cliente_documento(
            campos[1],
            campos[2]
        )

        if cliente is None:
            return jsonify({
                "error": "El cliente fue registrado, pero no se pudo consultar."
            }), 500

        return jsonify({
            "mensaje": "Cliente registrado correctamente.",
            "cliente": cliente,
            "motos": consultar_motos_propietario(
                cliente["id_cliente"]
            )
        }), 201

    except Exception as error:
        return jsonify({
            "error": str(error)
        }), 400


# REGISTRAR MOTOCICLETA DESDE EL MODAL

@ordenes_bp.route('/api/motos/registrar', methods=['POST'])
def api_registrar_moto():

    datos = request.get_json(silent=True) or {}

    try:
        id_cliente = int(datos.get("propietario_id"))

        marca = datos.get("marca", "").strip()
        modelo = datos.get("modelo", "").strip()
        anio = datos.get("anio")
        placa = datos.get("placa", "").strip().upper()
        cilindraje = datos.get("cilindraje")

        if not all([marca, anio, placa, cilindraje]):
            return jsonify({
                "error": "Completa los campos obligatorios de la motocicleta."
            }), 400

        registrar_moto(
            marca,
            modelo,
            int(anio),
            placa,
            datos.get("chasis", "").strip(),
            datos.get("color", "").strip(),
            int(cilindraje),
            id_cliente
        )

        return jsonify({
            "mensaje": "Motocicleta registrada correctamente."
        }), 201

    except Exception as error:
        return jsonify({
            "error": str(error)
        }), 400


# REGISTRAR ORDEN

@ordenes_bp.route('/api/ordenes/registrar', methods=['POST'])
def api_registrar_orden():

    datos = request.get_json(silent=True) or {}

    try:
        id_cliente = int(datos.get("id_cliente"))
        id_moto = int(datos.get("id_moto"))

        tipo = datos.get("tipo", "").strip()
        observaciones = datos.get(
            "observaciones", ""
        ).strip()

        detalles = datos.get("detalles", [])

        tipos_validos = [
            "Garantia",
            "Comun",
            "Promo"
        ]

        if tipo not in tipos_validos:
            return jsonify({
                "error": "Selecciona un tipo de orden válido."
            }), 400

        if not detalles:
            return jsonify({
                "error": "Agrega al menos un servicio a la orden."
            }), 400

        id_orden = registrar_orden(
            id_cliente,
            id_moto,
            tipo,
            observaciones,
            detalles
        )

        return jsonify({
            "mensaje": "Orden registrada correctamente.",
            "id_orden": id_orden,
            "numero_orden": f"OS-{id_orden:06d}"
        }), 201

    except (TypeError, ValueError) as error:
        return jsonify({
            "error": str(error)
        }), 400

    except Exception as error:
        return jsonify({
            "error": f"No fue posible registrar la orden: {str(error)}"
        }), 500



# CONSULTAR UNA ORDEN EXISTENTE

@ordenes_bp.route('/consultar/<int:id_ordenservicio>')
def consultar_orden(id_ordenservicio):

    orden = consultar_orden_id(id_ordenservicio)

    if orden is None:
        return jsonify({
            "error": "La orden solicitada no existe."
        }), 404

    detalles = consultar_detalle_orden(
        id_ordenservicio
    )

    return jsonify({
        "orden": orden,
        "detalles": detalles
    })


# ACTUALIZAR ORDEN

@ordenes_bp.route(
    '/api/ordenes/actualizar/<int:id_ordenservicio>',
    methods=['POST']
)
def api_actualizar_orden(id_ordenservicio):

    datos = request.get_json(silent=True) or {}

    try:

        estado = datos.get("estado", "").strip()

        if not estado:
            return jsonify({
                "error": "Debes seleccionar un estado."
            }), 400

        actualizar_orden(
            id_ordenservicio=id_ordenservicio,
            estado=estado,
            tipo=datos.get("tipo"),
            observaciones=datos.get("observaciones"),
            detalles=datos.get("detalles")
        )

        return jsonify({
            "mensaje": "Orden actualizada correctamente."
        }), 200

    except ValueError as error:

        return jsonify({
            "error": str(error)
        }), 400

    except Exception as error:

        return jsonify({
            "error": f"No fue posible actualizar la orden: {str(error)}"
        }), 500