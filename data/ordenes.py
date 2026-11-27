from conexion import obtener_conexion
from decimal import Decimal, InvalidOperation


# CONSULTAR TODAS LAS ÓRDENES

def consultar_ordenes():

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT
                os.id_ordenservicio,
                os.fecha_ingreso,
                os.fecha_salida,
                os.tipo,
                os.estado,
                os.observaciones,
                m.placa,
                m.marca,
                m.modelo,
                c.nombre AS propietario

            FROM Orden_servicio os

            INNER JOIN Motos m
                ON os.id_moto = m.id_moto

            LEFT JOIN Clientes c
                ON m.propietario_id = c.id_cliente

            ORDER BY os.fecha_ingreso DESC
        """)

        columnas = [columna[0] for columna in cursor.description]

        ordenes = [
            {
                **dict(zip(columnas, fila)),
                "numero_orden": f"OS-{fila[0]:06d}"
            }
            for fila in cursor.fetchall()
        ]

        return ordenes

    finally:
        conexion.close()



# CONSULTAR INFORMACIÓN GENERAL DE UNA ORDEN

def consultar_orden_id(id_ordenservicio):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT
                os.id_ordenservicio,
                os.fecha_ingreso,
                os.fecha_salida,
                os.tipo,
                os.estado,
                os.observaciones,
                m.placa

            FROM Orden_servicio os

            INNER JOIN Motos m
                ON os.id_moto = m.id_moto

            WHERE os.id_ordenservicio = ?
        """, (id_ordenservicio,))

        fila = cursor.fetchone()

        if fila is None:
            return None

        columnas = [columna[0] for columna in cursor.description]

        orden = dict(zip(columnas, fila))

        orden["numero_orden"] = (
            f"OS-{orden['id_ordenservicio']:06d}"
        )

        return orden

    finally:
        conexion.close()


# CONSULTAR DETALLES DE UNA ORDEN

def consultar_detalle_orden(id_ordenservicio):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT
                ds.id_detalleservicio,
                ds.id_ordenservicio,
                ds.id_servicio,
                ds.id_mecanico,
                s.codigo,
                s.nombre AS servicio,
                ds.valor,
                m.nombre AS mecanico

            FROM Detalle_servicio ds

            INNER JOIN Servicios s
                ON ds.id_servicio = s.id_servicio

            INNER JOIN Mecanicos m
                ON ds.id_mecanico = m.id_mecanico

            WHERE ds.id_ordenservicio = ?

            ORDER BY ds.id_detalleservicio
        """, (id_ordenservicio,))

        columnas = [columna[0] for columna in cursor.description]

        detalles = [
            dict(zip(columnas, fila))
            for fila in cursor.fetchall()
        ]

        return detalles

    finally:
        conexion.close()


# CONSULTAR ORDEN COMPLETA PARA EDICIÓN

def consultar_orden_edicion(id_ordenservicio):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        # Información general, cliente y motocicleta
        cursor.execute("""
            SELECT
                os.id_ordenservicio,
                os.fecha_ingreso,
                os.fecha_salida,
                os.tipo,
                os.estado,
                os.observaciones,

                m.id_moto,
                m.placa,
                m.marca,
                m.modelo,
                m.anio,
                m.cilindraje,
                m.color,
                m.chasis,
                m.propietario_id,

                c.id_cliente,
                c.nombre AS cliente,
                c.tipo_documento,
                c.documento,
                c.correo,
                c.telefono

            FROM Orden_servicio os

            INNER JOIN Motos m
                ON os.id_moto = m.id_moto

            INNER JOIN Clientes c
                ON m.propietario_id = c.id_cliente

            WHERE os.id_ordenservicio = ?
        """, (id_ordenservicio,))

        fila = cursor.fetchone()

        if fila is None:
            return None

        columnas = [
            columna[0] for columna in cursor.description
        ]

        orden = dict(zip(columnas, fila))

        orden["numero_orden"] = (
            f"OS-{orden['id_ordenservicio']:06d}"
        )

        # Consultar servicios y mecánicos asociados
        cursor.execute("""
            SELECT
                ds.id_detalleservicio,
                ds.id_servicio,
                ds.id_mecanico,
                s.codigo,
                s.nombre AS servicio,
                ds.valor,
                m.nombre AS mecanico

            FROM Detalle_servicio ds

            INNER JOIN Servicios s
                ON ds.id_servicio = s.id_servicio

            INNER JOIN Mecanicos m
                ON ds.id_mecanico = m.id_mecanico

            WHERE ds.id_ordenservicio = ?

            ORDER BY ds.id_detalleservicio
        """, (id_ordenservicio,))

        columnas_detalles = [
            columna[0] for columna in cursor.description
        ]

        detalles = [
            dict(zip(columnas_detalles, fila))
            for fila in cursor.fetchall()
        ]

        return {
            "orden": orden,
            "detalles": detalles
        }

    finally:
        conexion.close()


# REGISTRAR ORDEN Y SUS SERVICIOS

def registrar_orden(
    id_cliente,
    id_moto,
    tipo,
    observaciones,
    detalles
):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        # Validar que la motocicleta pertenezca al cliente
        cursor.execute("""
            SELECT 1
            FROM Motos
            WHERE id_moto = ?
              AND propietario_id = ?
        """, (id_moto, id_cliente))

        if cursor.fetchone() is None:
            raise ValueError(
                "La motocicleta seleccionada no pertenece al cliente."
            )

        # Crear la orden
        cursor.execute("""
            INSERT INTO Orden_servicio (
                id_moto,
                tipo,
                estado,
                observaciones
            )
            OUTPUT INSERTED.id_ordenservicio
            VALUES (?, ?, 'Ingresada', ?)
        """, (id_moto, tipo, observaciones))

        id_orden = cursor.fetchone()[0]

        # Registrar cada servicio
        for detalle in detalles:

            id_servicio = int(detalle["id_servicio"])
            id_mecanico = int(detalle["id_mecanico"])

            # Validar servicio
            cursor.execute("""
                SELECT 1
                FROM Servicios
                WHERE id_servicio = ?
            """, (id_servicio,))

            if cursor.fetchone() is None:
                raise ValueError(
                    f"El servicio con ID {id_servicio} no existe."
                )

            # Validar mecánico activo
            cursor.execute("""
                SELECT 1
                FROM Mecanicos
                WHERE id_mecanico = ?
                  AND estado = 1
            """, (id_mecanico,))

            if cursor.fetchone() is None:
                raise ValueError(
                    f"El mecánico con ID {id_mecanico} no está activo."
                )

            # Validar valor personalizado
            try:
                valor = Decimal(str(detalle["valor"]))

                if not valor.is_finite() or valor < 0:
                    raise ValueError(
                        "El valor del servicio no es válido."
                    )

                valor = valor.quantize(Decimal("0.01"))

                if valor > Decimal("9999999999.99"):
                    raise ValueError(
                        "El valor del servicio supera el máximo permitido."
                    )

            except (InvalidOperation, KeyError, TypeError):
                raise ValueError(
                    "Debes ingresar un valor válido para cada servicio."
                )

            # Insertar detalle
            cursor.execute("""
                INSERT INTO Detalle_servicio (
                    id_ordenservicio,
                    id_servicio,
                    id_mecanico,
                    valor
                )
                VALUES (?, ?, ?, ?)
            """, (
                id_orden,
                id_servicio,
                id_mecanico,
                valor
            ))

        conexion.commit()

        return id_orden

    except Exception:
        conexion.rollback()
        raise

    finally:
        conexion.close()

# ACTUALIZAR ORDEN Y SUS SERVICIOS

def actualizar_orden(
    id_ordenservicio,
    estado,
    tipo=None,
    observaciones=None,
    detalles=None
):

    conexion = obtener_conexion()

    estados_validos = [
        "Ingresada",
        "En revision",
        "Pausa",
        "Finalizada",
        "Entregada"
    ]

    tipos_validos = [
        "Garantia",
        "Comun",
        "Promo"
    ]

    try:
        cursor = conexion.cursor()

        # 1. Consultar y bloquear la orden durante la transacción.

        cursor.execute("""
            SELECT estado
            FROM Orden_servicio WITH (UPDLOCK, ROWLOCK)
            WHERE id_ordenservicio = ?
        """, (id_ordenservicio,))

        fila = cursor.fetchone()

        if fila is None:
            raise ValueError("La orden solicitada no existe.")

        estado_actual = fila[0]

        # 2. Validar el nuevo estado.

        if estado not in estados_validos:
            raise ValueError("El estado seleccionado no es válido.")

        # 3. Determinar si se permite editar el detalle.

        estados_editables = [
            "Ingresada",
            "En revision",
            "Pausa"
        ]

        permite_editar = estado_actual in estados_editables

        if permite_editar:

            if tipo not in tipos_validos:
                raise ValueError("El tipo de orden no es válido.")

            if detalles is None or not isinstance(detalles, list):
                raise ValueError(
                    "No se recibieron los servicios de la orden."
                )

            if not detalles:
                raise ValueError(
                    "La orden debe contener al menos un servicio."
                )

            # Obtener las asignaciones que ya existían.
            # Permite conservar mecánicos que posteriormente fueron desactivados.

            cursor.execute("""
                SELECT id_servicio, id_mecanico
                FROM Detalle_servicio
                WHERE id_ordenservicio = ?
            """, (id_ordenservicio,))

            asignaciones_actuales = {
                (fila[0], fila[1])
                for fila in cursor.fetchall()
            }

            detalles_validados = []

            # 4. Validar cada servicio.

            for detalle in detalles:

                try:
                    id_servicio = int(detalle["id_servicio"])
                    id_mecanico = int(detalle["id_mecanico"])

                except (KeyError, TypeError, ValueError):
                    raise ValueError(
                        "Hay un servicio o mecánico sin seleccionar."
                    )

                # Verificar que el servicio exista.

                cursor.execute("""
                    SELECT 1
                    FROM Servicios
                    WHERE id_servicio = ?
                """, (id_servicio,))

                if cursor.fetchone() is None:
                    raise ValueError(
                        f"El servicio con ID {id_servicio} no existe."
                    )

                # Verificar si el mecánico está activo.

                cursor.execute("""
                    SELECT 1
                    FROM Mecanicos
                    WHERE id_mecanico = ?
                      AND estado = 1
                """, (id_mecanico,))

                mecanico_activo = cursor.fetchone() is not None

                # Si está inactivo, solo se permite conservar
                # una asignación que ya existía en esta orden.

                asignacion_existente = (
                    id_servicio,
                    id_mecanico
                ) in asignaciones_actuales

                if not mecanico_activo and not asignacion_existente:
                    raise ValueError(
                        f"El mecánico con ID {id_mecanico} "
                        "no está activo."
                    )

                # Validar valor personalizado.

                try:
                    valor = Decimal(str(detalle["valor"]))

                    if not valor.is_finite() or valor < 0:
                        raise ValueError(
                            "El valor de un servicio no es válido."
                        )

                    valor = valor.quantize(Decimal("0.01"))

                    if valor > Decimal("9999999999.99"):
                        raise ValueError(
                            "El valor de un servicio supera "
                            "el máximo permitido."
                        )

                except (InvalidOperation, KeyError, TypeError):
                    raise ValueError(
                        "Debes ingresar un valor válido para cada servicio."
                    )

                detalles_validados.append({
                    "id_servicio": id_servicio,
                    "id_mecanico": id_mecanico,
                    "valor": valor
                })

            # 5. Actualizar información general de la orden.

            cursor.execute("""
                UPDATE Orden_servicio
                SET
                    estado = ?,
                    tipo = ?,
                    observaciones = ?,
                    fecha_salida = CASE
                        WHEN ? = 'Entregada' AND fecha_salida IS NULL
                        THEN GETDATE()
                        ELSE fecha_salida
                    END
                WHERE id_ordenservicio = ?
            """, (
                estado,
                tipo,
                observaciones or "",
                estado,
                id_ordenservicio
            ))

            # 6. Reemplazar los detalles de la orden.

            cursor.execute("""
                DELETE FROM Detalle_servicio
                WHERE id_ordenservicio = ?
            """, (id_ordenservicio,))

            for detalle in detalles_validados:

                cursor.execute("""
                    INSERT INTO Detalle_servicio (
                        id_ordenservicio,
                        id_servicio,
                        id_mecanico,
                        valor
                    )
                    VALUES (?, ?, ?, ?)
                """, (
                    id_ordenservicio,
                    detalle["id_servicio"],
                    detalle["id_mecanico"],
                    detalle["valor"]
                ))

        else:

            # 7. Si la orden está finalizada o entregada,
            # actualizar exclusivamente el estado y la fecha de salida.

            cursor.execute("""
                UPDATE Orden_servicio
                SET
                    estado = ?,
                    fecha_salida = CASE
                        WHEN ? = 'Entregada' AND fecha_salida IS NULL
                        THEN GETDATE()
                        ELSE fecha_salida
                    END
                WHERE id_ordenservicio = ?
            """, (
                estado,
                estado,
                id_ordenservicio
            ))

        # 8. Confirmar los cambios.

        conexion.commit()

        return True

    except Exception:
        conexion.rollback()
        raise

    finally:
        conexion.close()
