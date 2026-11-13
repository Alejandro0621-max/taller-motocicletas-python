from flask import Flask, render_template, abort, url_for
from routes.repuestos import repuestos_bp
from routes.servicios import servicios_bp
from routes.clientes import clientes_bp



app = Flask(__name__)

# Registrar los grupos de rutas
app.register_blueprint(repuestos_bp)
app.register_blueprint(servicios_bp)
app.register_blueprint(clientes_bp, url_prefix='/clientes')


# Diccionario de menú lateral
paginas = {
    "factura": "Facturación",
    "orden_servicio": "Orden de Servicio",
    "clientes": "Clientes",
    "motos": "Motocicletas",
    "inventario": "Inventario",
    "servicios": "Servicios",
    "/": "Salir"
}


# Menú lateral dinámico
@app.context_processor
def inject_menu():

    paginas = {
        url_for('ver_pagina', pagina='factura'): 'Facturación',
        url_for('ver_pagina', pagina='orden_servicio'): 'Orden de Servicio',
        url_for('clientes.inicio_clientes'): 'Clientes',
        url_for('ver_pagina', pagina='motos'): 'Motocicletas',
        url_for('ver_pagina', pagina='inventario'): 'Inventario',
        url_for('ver_pagina', pagina='servicios'): 'Servicios',
        url_for('index'): 'Salir'
    }

    return dict(lista_menu=paginas)


# Rutas generales
@app.route("/")
def index():
    return render_template("index.html")


@app.route("/<pagina>")
def ver_pagina(pagina):
    if pagina not in paginas:
        abort(404)

    return render_template(
        f"{pagina}.html",
        pagina_actual=pagina
    )


@app.route("/crear_factura")
def crear_factura():
    return render_template("crear_factura.html")


@app.route("/crear_orden")
def crear_orden():
    return render_template("crear_orden.html")


if __name__ == "__main__":
    app.run(debug=True, port=5000)
