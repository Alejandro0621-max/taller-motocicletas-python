use tallerMotos

--Disparador para descontar cantidades de inventario luego de facturar

CREATE TRIGGER trg_DescontarInventario
ON Ventas
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Identificar ventas que pasan a factura
    DECLARE @Ventas TABLE (
        id_venta INT PRIMARY KEY
    );

    INSERT INTO @Ventas
    SELECT i.id_venta
    FROM inserted i
    INNER JOIN deleted d
        ON i.id_venta = d.id_venta
    WHERE d.estado = 'prefactura'
      AND i.estado = 'factura';

    -- Verificar que haya suficientes existencias
    IF EXISTS (
        SELECT 1
        FROM Repuestos r
        INNER JOIN (
            SELECT
                dv.id_repuesto,
                SUM(dv.cantidad) AS cantidad
            FROM Detalle_venta dv
            INNER JOIN @Ventas v
                ON dv.id_venta = v.id_venta
            GROUP BY dv.id_repuesto
        ) d
            ON r.id_repuesto = d.id_repuesto
        WHERE r.stock < d.cantidad
    )
    BEGIN
        THROW 51001,
        'No hay suficientes existencias para generar la factura.',
        1;
    END;

    -- Descontar las existencias
    UPDATE r
    SET r.stock = r.stock - d.cantidad
    FROM Repuestos r
    INNER JOIN (
        SELECT
            dv.id_repuesto,
            SUM(dv.cantidad) AS cantidad
        FROM Detalle_venta dv
        INNER JOIN @Ventas v
            ON dv.id_venta = v.id_venta
        GROUP BY dv.id_repuesto
    ) d
        ON r.id_repuesto = d.id_repuesto;

END;
GO

-- Disparador para devolver cantidades al inventario luego de una devolucion

CREATE TRIGGER trg_DevolverInventario
ON Ventas
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Identificar ventas que regresan a prefactura
    DECLARE @Ventas TABLE (
        id_venta INT PRIMARY KEY
    );

    INSERT INTO @Ventas
    SELECT i.id_venta
    FROM inserted i
    INNER JOIN deleted d
        ON i.id_venta = d.id_venta
    WHERE d.estado = 'factura'
      AND i.estado = 'prefactura';

    -- Devolver las cantidades al inventario
    UPDATE r
    SET r.stock = r.stock + d.cantidad
    FROM Repuestos r
    INNER JOIN (
        SELECT
            dv.id_repuesto,
            SUM(dv.cantidad) AS cantidad
        FROM Detalle_venta dv
        INNER JOIN @Ventas v
            ON dv.id_venta = v.id_venta
        GROUP BY dv.id_repuesto
    ) d
        ON r.id_repuesto = d.id_repuesto;

END;
GO