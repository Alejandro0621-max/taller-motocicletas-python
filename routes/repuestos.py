# GESTIONA LAS RUTAS PARA LA PAGINA DE REPUESTOS
from flask import Blueprint, render_template, request
from data.repuestos import (
    consultar_repuestos,
    consultar_categorias,
    consulta_repuesto_codigo,
    registrar_repuesto,
    actualizar_stock
)

repuestos_bp = Blueprint("repuestos", __name__)


@repuestos_bp.route("/inventario")
def inventario():
    repuestos = consultar_repuestos()
    categorias = consultar_categorias()

    return render_template(
        "inventario.html",
        repuestos=repuestos,
        categorias=categorias,
        pagina_actual="inventario"
    )


@repuestos_bp.route("/buscar-repuesto/<codigo>")
def buscar_repuesto(codigo):
    repuesto = consulta_repuesto_codigo(codigo)

    if repuesto is None:
        return {"error": "No se encontró un producto con ese código"}, 404

    return repuesto


@repuestos_bp.route("/registrar-repuesto", methods=["POST"])
def registrar_producto():
    datos = request.get_json()

    codigo = datos["codigo"].strip()

    repuesto = consulta_repuesto_codigo(codigo)

    if repuesto is not None:
        return {"error": "Ya existe un producto con este código"}, 409

    registrar_repuesto(
        codigo,
        datos["nombre"],
        datos["id_categoria"],
        datos["valor"],
        datos["stock"],
        datos["minimo"],
        datos["descripcion"]
    )

    return {"mensaje": "Producto registrado correctamente"}, 201


@repuestos_bp.route("/actualizar-stock", methods=["POST"])
def actualizar_producto():
    datos = request.get_json()

    codigo = datos["codigo"].strip()
    cantidad = datos["cantidad"]

    if int(cantidad) <= 0:
        return {"error": "La cantidad debe ser mayor que cero"}, 400

    actualizado = actualizar_stock(codigo, int(cantidad))

    if not actualizado:
        return {"error": "No se encontró el producto"}, 404

    return {"mensaje": "Stock actualizado correctamente"}, 200
