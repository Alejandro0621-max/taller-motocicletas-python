
from flask import Blueprint, render_template, request, jsonify
from data.clientes import consultar_clientes
from data.motos import contar_motos, registrar_moto, consultar_motos, actualizar_moto

motos_bp = Blueprint('motos', __name__)


# Página principal del módulo
@motos_bp.route('/')
def motos():

    clientes = consultar_clientes()
    total = contar_motos()

    return render_template(
        'motos.html',
        clientes=clientes,
        total_motos=total
    )


# Ruta para registrar motocicletas
@motos_bp.route('/registrar', methods=['POST'])
def registrar():

    marca = request.form.get('marca')
    modelo = request.form.get('modelo')
    anio = request.form.get('anio')
    placa = request.form.get('placa')
    chasis = request.form.get('chasis')
    color = request.form.get('color')
    cilindraje = request.form.get('cilindraje')
    propietario_id = request.form.get('propietario_id')

    try:
        # Normalizar datos
        placa = placa.replace(" ", "").upper()
        marca = marca.replace(" ", "").upper()

        propietario_id = int(propietario_id) if propietario_id else None

        registrar_moto(
            marca,
            modelo,
            int(anio),
            placa,
            chasis,
            color,
            int(cilindraje),
            propietario_id
        )

        return jsonify({
            'exito': True,
            'mensaje': 'Motocicleta registrada correctamente.'
        })

    except Exception as e:
        print(f"Error al registrar motocicleta: {e}")

        return jsonify({
            'exito': False,
            'mensaje': 'No fue posible registrar la motocicleta. Verifica que la placa y el número de chasis no estén registrados.'
        }), 400


# Página para consultar motocicletas
@motos_bp.route('/consultar')
def consultar():

    motocicletas = consultar_motos()
    clientes = consultar_clientes()

    return render_template(
        'consultar_motos.html',
        motocicletas=motocicletas,
        clientes=clientes
    )

# Actualizar información de una motocicleta
@motos_bp.route('/actualizar', methods=['POST'])
def actualizar():

    placa_original = request.form.get('placa_original')
    modelo = request.form.get('modelo')
    cilindraje = request.form.get('cilindraje')
    chasis = request.form.get('chasis')
    color = request.form.get('color')
    propietario_id = request.form.get('propietario_id')

    try:
        cilindraje = int(cilindraje)
        propietario_id = int(propietario_id) if propietario_id else None

        resultado = actualizar_moto(
            placa_original,
            modelo,
            cilindraje,
            chasis,
            color,
            propietario_id
        )

        if resultado:
            return jsonify({
                'exito': True,
                'mensaje': 'Motocicleta actualizada correctamente.'
            })

        return jsonify({
            'exito': False,
            'mensaje': 'No se encontró la motocicleta que deseas actualizar.'
        }), 404

    except Exception as e:
        print(f"Error al actualizar motocicleta: {e}")

        return jsonify({
            'exito': False,
            'mensaje': 'No fue posible actualizar la motocicleta. Verifica los datos ingresados.'
        }), 400