
from conexion import obtener_conexion
from decimal import Decimal, InvalidOperation


# CONSULTAR CLIENTES, VENDEDORES Y REPUESTOS

def consultar_catalogos_factura():

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT
                id_cliente,
                nombre,
                tipo_documento,
                documento,
                correo,
                telefono
            FROM Clientes
            ORDER BY nombre
        """)

        clientes = [
            dict(zip(
                [col[0] for col in cursor.description],
                fila
            ))
            for fila in cursor.fetchall()
        ]

        cursor.execute("""
            SELECT
                id_vendedor,
                nombre
            FROM Vendedores
            WHERE estado = 1
            ORDER BY nombre
        """)

        vendedores = [
            dict(zip(
                [col[0] for col in cursor.description],
                fila
            ))
            for fila in cursor.fetchall()
        ]

        cursor.execute("""
            SELECT
                id_repuesto,
                codigo,
                nombre,
                stock,
                valor
            FROM Repuestos
            WHERE stock > 0
            ORDER BY nombre
        """)

        repuestos = [
            dict(zip(
                [col[0] for col in cursor.description],
                fila
            ))
            for fila in cursor.fetchall()
        ]

        return {
            "clientes": clientes,
            "vendedores": vendedores,
            "repuestos": repuestos
        }

    finally:
        conexion.close()


# CONSULTAR ÓRDENES DISPONIBLES PARA FACTURACIÓN

def consultar_ordenes_disponibles():

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT
                os.id_ordenservicio,
                m.propietario_id AS id_cliente,
                m.id_moto,
                m.placa,
                m.marca,
                m.modelo,
                c.nombre AS cliente,
                os.estado,
                c.tipo_documento,
                c.documento,
                c.correo,
                c.telefono

            FROM Orden_servicio os

            INNER JOIN Motos m
                ON os.id_moto = m.id_moto

            INNER JOIN Clientes c
                ON m.propietario_id = c.id_cliente

            WHERE NOT EXISTS (
                  SELECT 1
                  FROM Ventas v
                  WHERE v.id_ordenservicio = os.id_ordenservicio
              )

            ORDER BY os.fecha_ingreso DESC
        """)

        columnas = [
            col[0] for col in cursor.description
        ]

        ordenes = []

        for fila in cursor.fetchall():

            orden = dict(zip(columnas, fila))

            orden["numero_orden"] = (
                f"OS-{orden['id_ordenservicio']:06d}"
            )

            ordenes.append(orden)

        return ordenes

    finally:
        conexion.close()


# CONSULTAR LOS SERVICIOS DE UNA ORDEN

def consultar_servicios_factura(id_ordenservicio):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT
                ds.id_detalleservicio,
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

        columnas = [
            col[0] for col in cursor.description
        ]

        return [
            dict(zip(columnas, fila))
            for fila in cursor.fetchall()
        ]

    finally:
        conexion.close()


# REGISTRAR CLIENTE DESDE FACTURACIÓN

def registrar_cliente_factura(datos):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            INSERT INTO Clientes (
                nombre,
                tipo_documento,
                documento,
                correo,
                telefono
            )

            OUTPUT INSERTED.id_cliente

            VALUES (?, ?, ?, ?, ?)
        """, (
            datos["nombre"],
            datos["tipo_documento"],
            datos["documento"],
            datos["correo"],
            datos.get("telefono")
        ))

        id_cliente = cursor.fetchone()[0]

        conexion.commit()

        return id_cliente

    finally:
        conexion.close()


# VALIDAR VALORES DE LOS REPUESTOS

def validar_detalles_repuestos(cursor, detalles):

    detalles_validados = []

    for detalle in detalles:

        try:
            id_repuesto = int(detalle["id_repuesto"])
            cantidad = int(detalle["cantidad"])

        except (KeyError, TypeError, ValueError):
            raise ValueError(
                "Hay un repuesto o una cantidad inválida."
            )

        if cantidad <= 0:
            raise ValueError(
                "La cantidad debe ser mayor que cero."
            )

        cursor.execute("""
            SELECT
                codigo,
                nombre,
                stock,
                valor
            FROM Repuestos
            WHERE id_repuesto = ?
        """, (id_repuesto,))

        repuesto = cursor.fetchone()

        if repuesto is None:
            raise ValueError(
                "Uno de los repuestos seleccionados no existe."
            )

        codigo, nombre, stock, valor = repuesto

        if cantidad > stock:
            raise ValueError(
                f"No hay suficiente stock de {nombre}. "
                f"Disponible: {stock}."
            )

        detalles_validados.append({
            "id_repuesto": id_repuesto,
            "cantidad": cantidad,
            "valor": Decimal(str(valor))
        })

    return detalles_validados


# VALIDAR CLIENTE, VENDEDOR Y ORDEN

def validar_encabezado_factura(
    cursor,
    id_cliente,
    id_vendedor,
    id_ordenservicio=None
):

    cursor.execute("""
        SELECT 1
        FROM Clientes
        WHERE id_cliente = ?
    """, (id_cliente,))

    if cursor.fetchone() is None:
        raise ValueError("El cliente seleccionado no existe.")

    cursor.execute("""
        SELECT 1
        FROM Vendedores
        WHERE id_vendedor = ?
          AND estado = 1
    """, (id_vendedor,))

    if cursor.fetchone() is None:
        raise ValueError("El vendedor seleccionado no está activo.")

    if id_ordenservicio:

        cursor.execute("""
            SELECT
                m.propietario_id,
                os.estado
            FROM Orden_servicio os
            INNER JOIN Motos m
                ON os.id_moto = m.id_moto
            WHERE os.id_ordenservicio = ?
        """, (id_ordenservicio,))

        orden = cursor.fetchone()

        if orden is None:
            raise ValueError("La orden seleccionada no existe.")

        if orden[0] != id_cliente:
            raise ValueError(
                "La orden no pertenece al cliente seleccionado."
            )

        if orden[1] not in ("Finalizada", "Entregada"):
            raise ValueError(
                "La orden todavía no está disponible para facturación."
            )

        cursor.execute("""
            SELECT 1
            FROM Ventas
            WHERE id_ordenservicio = ?
        """, (id_ordenservicio,))

        if cursor.fetchone() is not None:
            raise ValueError(
                "Esta orden ya está asociada a una venta."
            )


# CALCULAR TOTAL DE LA VENTA

def calcular_total_factura(
    cursor,
    id_ordenservicio,
    detalles
):

    total_repuestos = sum(
        (
            detalle["valor"] * detalle["cantidad"]
            for detalle in detalles
        ),
        Decimal("0.00")
    )

    total_servicios = Decimal("0.00")

    if id_ordenservicio:

        cursor.execute("""
            SELECT COALESCE(SUM(valor), 0)
            FROM Detalle_servicio
            WHERE id_ordenservicio = ?
        """, (id_ordenservicio,))

        total_servicios = Decimal(
            str(cursor.fetchone()[0])
        )

    return (
        total_repuestos + total_servicios
    ).quantize(Decimal("0.01"))


# REGISTRAR PREFACTURA

def registrar_prefactura(datos):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        id_cliente = int(datos["id_cliente"])
        id_vendedor = int(datos["id_vendedor"])

        id_ordenservicio = datos.get("id_ordenservicio")

        if id_ordenservicio:
            id_ordenservicio = int(id_ordenservicio)

        detalles = datos.get("detalles", [])

        validar_encabezado_factura(
            cursor,
            id_cliente,
            id_vendedor,
            id_ordenservicio
        )

        detalles_validados = validar_detalles_repuestos(
            cursor,
            detalles
        )

        if not detalles_validados and not id_ordenservicio:
            raise ValueError(
                "La prefactura debe tener al menos un repuesto "
                "o una orden de servicio."
            )

        total = calcular_total_factura(
            cursor,
            id_ordenservicio,
            detalles_validados
        )

        cursor.execute("""
            INSERT INTO Ventas (
                id_cliente,
                id_ordenservicio,
                id_vendedor,
                estado,
                pago,
                total,
                observaciones
            )

            OUTPUT INSERTED.id_venta

            VALUES (?, ?, ?, 'prefactura',
                    'No aplica pago', ?, ?)
        """, (
            id_cliente,
            id_ordenservicio,
            id_vendedor,
            total,
            datos.get("observaciones", "")
        ))

        id_venta = cursor.fetchone()[0]

        for detalle in detalles_validados:

            cursor.execute("""
                INSERT INTO Detalle_venta (
                    id_venta,
                    id_repuesto,
                    cantidad,
                    valor
                )
                VALUES (?, ?, ?, ?)
            """, (
                id_venta,
                detalle["id_repuesto"],
                detalle["cantidad"],
                detalle["valor"]
            ))

        conexion.commit()

        return id_venta

    finally:
        conexion.close()


# CONSULTAR FACTURAS Y PREFACTURAS

def consultar_facturas():

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT
                v.id_venta,
                v.factura,
                v.fecha,
                v.total,
                v.estado,
                v.pago,
                c.nombre AS cliente,
                v.observaciones

            FROM Ventas v

            INNER JOIN Clientes c
                ON v.id_cliente = c.id_cliente

            ORDER BY v.fecha DESC
        """)

        columnas = [
            col[0] for col in cursor.description
        ]

        return [
            dict(zip(columnas, fila))
            for fila in cursor.fetchall()
        ]

    finally:
        conexion.close()


# CONSULTAR DETALLE DE UNA VENTA

def consultar_factura_detalle(id_venta):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT
                v.id_venta,
                v.factura,
                v.fecha,
                v.total,
                v.estado,
                v.pago,
                v.observaciones,

                c.id_cliente,
                c.nombre AS cliente,
                c.tipo_documento,
                c.documento,
                c.correo,
                c.telefono,

                ven.nombre AS vendedor,

                os.id_ordenservicio

            FROM Ventas v

            INNER JOIN Clientes c
                ON v.id_cliente = c.id_cliente

            INNER JOIN Vendedores ven
                ON v.id_vendedor = ven.id_vendedor

            LEFT JOIN Orden_servicio os
                ON v.id_ordenservicio = os.id_ordenservicio

            WHERE v.id_venta = ?
        """, (id_venta,))

        fila = cursor.fetchone()

        if fila is None:
            return None

        columnas = [
            col[0] for col in cursor.description
        ]

        venta = dict(zip(columnas, fila))

        cursor.execute("""
            SELECT
                dv.id_detalleventa,
                r.codigo,
                r.nombre,
                dv.cantidad,
                dv.valor,
                (dv.cantidad * dv.valor) AS subtotal

            FROM Detalle_venta dv

            INNER JOIN Repuestos r
                ON dv.id_repuesto = r.id_repuesto

            WHERE dv.id_venta = ?
        """, (id_venta,))

        columnas = [
            col[0] for col in cursor.description
        ]

        repuestos = [
            dict(zip(columnas, fila))
            for fila in cursor.fetchall()
        ]

        servicios = []

        if venta["id_ordenservicio"]:

            servicios = consultar_servicios_factura(
                venta["id_ordenservicio"]
            )

        return {
            "venta": venta,
            "repuestos": repuestos,
            "servicios": servicios
        }

    finally:
        conexion.close()


# CONFIRMAR PREFACTURA Y GENERAR FACTURA

def confirmar_factura(id_venta, pago):

    if pago not in ("Pagada", "Pendiente Pago"):
        raise ValueError("El estado de pago no es válido.")

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT estado
            FROM Ventas
            WHERE id_venta = ?
        """, (id_venta,))

        fila = cursor.fetchone()

        if fila is None:
            raise ValueError("La venta solicitada no existe.")

        if fila[0] != "prefactura":
            raise ValueError(
                "Solo se pueden confirmar prefacturas."
            )

        numero_factura = f"FAC-{id_venta:06d}"

        cursor.execute("""
            UPDATE Ventas
            SET
                factura = ?,
                estado = 'factura',
                pago = ?
            WHERE id_venta = ?
              AND estado = 'prefactura'
        """, (
            numero_factura,
            pago,
            id_venta
        ))

        conexion.commit()

        return numero_factura

    finally:
        conexion.close()


# ANULAR VENTA

def anular_factura(id_venta):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            UPDATE Ventas
            SET estado = 'anulada'
            WHERE id_venta = ?
              AND estado IN ('prefactura', 'factura')
        """, (id_venta,))

        if cursor.rowcount == 0:
            raise ValueError(
                "No se encontró una venta que pueda anularse."
            )

        conexion.commit()

        return True

    finally:
        conexion.close()
