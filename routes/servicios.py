from flask import Blueprint, render_template, request
from data.servicios import (
    consultar_servicios,
    consultar_servicio_codigo,
    registrar_servicio
)

servicios_bp = Blueprint("servicios", __name__)


@servicios_bp.route("/servicios")
def servicios():

    lista_servicios = consultar_servicios()

    return render_template(
        "Servicios.html",
        servicios=lista_servicios,
        pagina_actual="Servicios"
    )


@servicios_bp.route("/registrar-servicio", methods=["POST"])
def crear_servicio():

    datos = request.get_json()

    if not datos:
        return {"error": "No se recibieron datos"}, 400

    codigo = datos["codigo"].strip()
    nombre = datos["nombre"].strip()
    valor = datos["valor"]
    descripcion = datos.get("descripcion", "").strip()

    servicio = consultar_servicio_codigo(codigo, nombre)

    if servicio is not None:
        return {
            "error": "Ya existe un servicio con ese código o nombre"
        }, 409

    registrar_servicio(
        codigo,
        nombre,
        valor,
        descripcion
    )

    return {
        "mensaje": "Servicio registrado correctamente"
    }, 201