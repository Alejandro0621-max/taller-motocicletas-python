from flask import Blueprint, render_template, request, jsonify, abort, current_app
from permisos import requiere_perfil
from data.vendedores import (
    consultar_vendedores, consultar_vendedor, registrar_vendedor,
    actualizar_vendedor, cambiar_estado_vendedor
)
from data.mecanicos import (
    consultar_mecanicos, consultar_mecanico, registrar_mecanico,
    actualizar_mecanico, cambiar_estado_mecanico
)

personal_bp = Blueprint('personal', __name__, url_prefix='/personal')


@personal_bp.route('/')
@requiere_perfil('propietario')
def inicio_personal():
    return render_template('personal.html')


@personal_bp.route('/vendedores')
@requiere_perfil('propietario')
def pagina_vendedores():
    return render_template(
        'personal_listado.html',
        titulo='Gestión de vendedores',
        tipo='vendedor',
        registros=consultar_vendedores()
    )


@personal_bp.route('/mecanicos')
@requiere_perfil('propietario')
def pagina_mecanicos():
    return render_template(
        'personal_listado.html',
        titulo='Gestión de mecánicos',
        tipo='mecanico',
        registros=consultar_mecanicos()
    )


def _datos_formulario():
    return {
        'nombre': request.form.get('nombre', '').strip(),
        'tipo_documento': request.form.get('tipo_documento', '').strip(),
        'documento': request.form.get('documento', '').strip(),
        'correo': request.form.get('correo', '').strip(),
        'telefono': request.form.get('telefono', '').strip()
    }


@personal_bp.route('/vendedores/registrar', methods=['POST'])
@requiere_perfil('propietario')
def crear_vendedor():
    datos = _datos_formulario()
    contrasena = request.form.get('contrasena', '')
    try:
        id_registro = registrar_vendedor(**datos, contrasena=contrasena)
        return jsonify({'exito': True, 'mensaje': 'Vendedor y usuario registrados correctamente.', 'id': id_registro}), 201
    except ValueError as error:
        return jsonify({'exito': False, 'mensaje': str(error)}), 400
    except Exception:
        current_app.logger.exception('Error al registrar vendedor')
        return jsonify({'exito': False, 'mensaje': 'No fue posible registrar el vendedor. Verifica que el documento y el correo no estén registrados.'}), 400


@personal_bp.route('/mecanicos/registrar', methods=['POST'])
@requiere_perfil('propietario')
def crear_mecanico():
    datos = _datos_formulario()
    contrasena = request.form.get('contrasena', '')
    try:
        id_registro = registrar_mecanico(**datos, contrasena=contrasena)
        return jsonify({'exito': True, 'mensaje': 'Mecánico y usuario registrados correctamente.', 'id': id_registro}), 201
    except ValueError as error:
        return jsonify({'exito': False, 'mensaje': str(error)}), 400
    except Exception:
        current_app.logger.exception('Error al registrar mecánico')
        return jsonify({'exito': False, 'mensaje': 'No fue posible registrar el mecánico. Verifica que el documento y el correo no estén registrados.'}), 400


@personal_bp.route('/vendedores/<int:id_vendedor>')
@requiere_perfil('propietario')
def detalle_vendedor(id_vendedor):
    registro = consultar_vendedor(id_vendedor)
    if registro is None:
        abort(404)
    registro['fecha_ingreso'] = registro['fecha_ingreso'].isoformat() if registro['fecha_ingreso'] else None
    return jsonify(registro)


@personal_bp.route('/mecanicos/<int:id_mecanico>')
@requiere_perfil('propietario')
def detalle_mecanico(id_mecanico):
    registro = consultar_mecanico(id_mecanico)
    if registro is None:
        abort(404)
    registro['fecha_ingreso'] = registro['fecha_ingreso'].isoformat() if registro['fecha_ingreso'] else None
    return jsonify(registro)


@personal_bp.route('/vendedores/<int:id_vendedor>/actualizar', methods=['POST'])
@requiere_perfil('propietario')
def editar_vendedor(id_vendedor):
    try:
        actualizado = actualizar_vendedor(id_vendedor, **_datos_formulario())
        if not actualizado:
            return jsonify({'exito': False, 'mensaje': 'No se encontró el vendedor.'}), 404
        return jsonify({'exito': True, 'mensaje': 'Vendedor actualizado correctamente.'})
    except Exception:
        current_app.logger.exception('Error al actualizar vendedor')
        return jsonify({'exito': False, 'mensaje': 'No fue posible actualizar el vendedor. Verifica documento y correo.'}), 400


@personal_bp.route('/mecanicos/<int:id_mecanico>/actualizar', methods=['POST'])
@requiere_perfil('propietario')
def editar_mecanico(id_mecanico):
    try:
        actualizado = actualizar_mecanico(id_mecanico, **_datos_formulario())
        if not actualizado:
            return jsonify({'exito': False, 'mensaje': 'No se encontró el mecánico.'}), 404
        return jsonify({'exito': True, 'mensaje': 'Mecánico actualizado correctamente.'})
    except Exception:
        current_app.logger.exception('Error al actualizar mecánico')
        return jsonify({'exito': False, 'mensaje': 'No fue posible actualizar el mecánico. Verifica documento y correo.'}), 400


@personal_bp.route('/vendedores/<int:id_vendedor>/estado', methods=['POST'])
@requiere_perfil('propietario')
def estado_vendedor(id_vendedor):
    estado = request.form.get('estado') == '1'
    if not cambiar_estado_vendedor(id_vendedor, estado):
        return jsonify({'exito': False, 'mensaje': 'No se encontró el vendedor.'}), 404
    return jsonify({'exito': True, 'mensaje': 'Estado actualizado correctamente.'})


@personal_bp.route('/mecanicos/<int:id_mecanico>/estado', methods=['POST'])
@requiere_perfil('propietario')
def estado_mecanico(id_mecanico):
    estado = request.form.get('estado') == '1'
    if not cambiar_estado_mecanico(id_mecanico, estado):
        return jsonify({'exito': False, 'mensaje': 'No se encontró el mecánico.'}), 404
    return jsonify({'exito': True, 'mensaje': 'Estado actualizado correctamente.'})
