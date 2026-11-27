from flask import Blueprint, render_template, request, jsonify
from data.clientes import consultar_clientes, contar_clientes, registrar_cliente, actualizar_cliente

clientes_bp = Blueprint('clientes', __name__)

# Página principal de clientes
@clientes_bp.route('/')
def inicio_clientes():

    total = contar_clientes()

    return render_template(
        'clientes.html',
        total_clientes=total
    )

# Página de consulta de clientes
@clientes_bp.route('/consultar')
def directorio_clientes():

    clientes = consultar_clientes()

    return render_template(
        'consultar_clientes.html',
        clientes=clientes
    )

@clientes_bp.route('/registrar', methods=['POST'])
def registrar():

    nombre = request.form.get('nombre')
    tipo_documento = request.form.get('tipo_documento')
    documento = request.form.get('documento')
    correo = request.form.get('correo')
    telefono = request.form.get('telefono')

    try:
        nombre = nombre.strip().capitalize()
        correo = correo.replace(" ", "").lower()
        registrar_cliente(
            nombre,
            tipo_documento,
            documento,
            correo,
            telefono
        )

        return jsonify({
            'exito': True,
            'mensaje': 'Cliente registrado correctamente'
        })

    except Exception as e:
        print(f"Error al registrar cliente: {e}")

        return jsonify({
            'exito': False,
            'mensaje': 'No fue posible registrar el cliente. Verifica que el documento y el correo no estén registrados.'
        }), 400

@clientes_bp.route('/actualizar', methods=['POST'])
def actualizar():

    id_cliente = request.form.get('id_cliente')
    correo = request.form.get('correo')
    telefono = request.form.get('telefono')

    try:
        actualizado = actualizar_cliente(id_cliente, correo, telefono)

        if not actualizado:
            return jsonify({
                'exito': False,
                'mensaje': 'No se encontró el cliente que deseas actualizar.'
            }), 404

        return jsonify({
            'exito': True,
            'mensaje': 'Cliente actualizado correctamente.'
        })

    except Exception as e:
        print(f"Error al actualizar cliente: {e}")

        return jsonify({
            'exito': False,
            'mensaje': 'No fue posible actualizar el cliente. Verifica que el correo no esté registrado.'
        }), 400