
import os
from datetime import timedelta
from flask import (Flask, render_template, abort, url_for, session, redirect, request, jsonify)
from routes.repuestos import repuestos_bp
from routes.servicios import servicios_bp
from routes.clientes import clientes_bp
from routes.motos import motos_bp
from routes.ordenes import ordenes_bp
from routes.facturas import facturas_bp
from routes.usuarios import usuarios_bp
from routes.personal import personal_bp


app = Flask(__name__)


# CONFIGURACION DE SESIONES

app.config['SECRET_KEY'] = os.environ.get(
    'FLASK_SECRET_KEY',
    'clave-desarrollo-cambiar-antes-de-produccion'
)

app.config['PERMANENT_SESSION_LIFETIME'] = timedelta(hours=8)

app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = False


# REGISTRO DE BLUEPRINTS

app.register_blueprint(repuestos_bp)
app.register_blueprint(servicios_bp)
app.register_blueprint(clientes_bp, url_prefix='/clientes')
app.register_blueprint(motos_bp, url_prefix='/motos')
app.register_blueprint(ordenes_bp, url_prefix='/orden_servicio')
app.register_blueprint(facturas_bp)
app.register_blueprint(usuarios_bp, url_prefix='/usuarios')
app.register_blueprint(personal_bp)


# PROTECCION GENERAL DE RUTAS

@app.before_request
def verificar_sesion():

    rutas_publicas = [
        'static',
        'usuarios.login'
    ]

    if request.endpoint in rutas_publicas:
        return None

    if not session.get('id_usuario'):

        # Respuesta para solicitudes API
        if request.is_json or '/api/' in request.path:

            return jsonify({
                'error': 'Debes iniciar sesión para acceder.'
            }), 401

        return redirect(url_for('usuarios.login'))


# MENU LATERAL DINAMICO

@app.context_processor
def inject_menu():

    # Sin sesión no mostrar opciones
    if not session.get('id_usuario'):
        return dict(lista_menu={})

    paginas = {

        url_for('facturas.listar_facturas'): 'Facturación',

        url_for('ordenes.orden_servicio'): 'Orden de Servicio',

        url_for('clientes.inicio_clientes'): 'Clientes',

        url_for('motos.motos'): 'Motocicletas',

        url_for('repuestos.inventario'): 'Inventario',

        url_for('servicios.servicios'): 'Servicios',

        url_for('usuarios.logout'): 'Salir'

    }

    if session.get('perfil') == 'propietario':
        paginas[url_for('personal.inicio_personal')] = 'Personal'
    

    return dict(lista_menu=paginas)


# RUTAS GENERALES

@app.route("/")
def index():

    return render_template("index.html")


@app.route("/<pagina>")
def ver_pagina(pagina):

    paginas = [
        'factura',
        'orden_servicio',
        'clientes',
        'motos',
        'inventario',
        'servicios'
    ]

    if pagina not in paginas:
        abort(404)

    return render_template(
        f"{pagina}.html",
        pagina_actual=pagina
    )


if __name__ == "__main__":

    app.run(debug=True, port=5000)
