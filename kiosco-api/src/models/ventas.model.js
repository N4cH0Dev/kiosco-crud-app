import pool from '../config/db.js';

/**
 * Crea una factura con sus ítems y descuenta el stock correspondiente
 * utilizando una TRANSACCIÓN SQL NATIVA (beginTransaction / commit / rollback).
 * Si falla cualquier verificación (producto inexistente o stock insuficiente),
 * se revierte toda la operación para mantener la integridad de los datos.
 */
export const crearVenta = async ({ usuarioId, items }) => {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // Agrupamos cantidades si un mismo producto llegara repetido en el array
    const cantidadesPorProducto = new Map();
    for (const item of items) {
      const actual = cantidadesPorProducto.get(item.producto_id) || 0;
      cantidadesPorProducto.set(item.producto_id, actual + item.cantidad);
    }

    const itemsProcesados = [];
    const alertasStock = [];
    let totalVenta = 0;

    // 1. Verificar existencia y stock suficiente bloqueando las filas (FOR UPDATE)
    for (const [productoId, cantidad] of cantidadesPorProducto.entries()) {
      const [filas] = await conn.query(
        `SELECT id, nombre, precio, stock, stock_minimo
         FROM productos
         WHERE id = ? AND usuario_id = ?
         FOR UPDATE`,
        [productoId, usuarioId]
      );

      const producto = filas[0];
      if (!producto) {
        const error = new Error(`El producto con ID ${productoId} no existe`);
        error.status = 404;
        throw error;
      }

      if (producto.stock < cantidad) {
        const error = new Error(
          `Stock insuficiente para "${producto.nombre}". Disponible: ${producto.stock}, solicitado: ${cantidad}`
        );
        error.status = 400;
        throw error;
      }

      const precioUnitario = Number(producto.precio);
      const subtotal = Number((precioUnitario * cantidad).toFixed(2));
      totalVenta = Number((totalVenta + subtotal).toFixed(2));

      itemsProcesados.push({
        producto_id: producto.id,
        producto_nombre: producto.nombre,
        cantidad,
        precio_unitario: precioUnitario,
        subtotal
      });

      const stockRestante = Number(producto.stock) - cantidad;
      const stockMinimo = Number(producto.stock_minimo);
      if (stockRestante <= stockMinimo) {
        alertasStock.push({
          producto_id: producto.id,
          producto_nombre: producto.nombre,
          stock_restante: stockRestante,
          stock_minimo: stockMinimo,
          nivel: stockRestante === 0 ? 'sin_stock' : 'bajo'
        });
      }
    }

    // 2. Insertar cabecera de factura
    const [resFactura] = await conn.query(
      'INSERT INTO facturas (fecha, total, usuario_id) VALUES (NOW(), ?, ?)',
      [totalVenta, usuarioId]
    );
    const facturaId = resFactura.insertId;

    // 3. Insertar detalle de factura y descontar stock de cada producto
    for (const item of itemsProcesados) {
      await conn.query(
        `INSERT INTO factura_productos (factura_id, producto_id, cantidad, precio_unitario, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [facturaId, item.producto_id, item.cantidad, item.precio_unitario, item.subtotal]
      );

      await conn.query(
        `UPDATE productos
         SET stock = stock - ?
         WHERE id = ? AND usuario_id = ?`,
        [item.cantidad, item.producto_id, usuarioId]
      );
    }

    // 4. Confirmar transacción
    await conn.commit();

    // Obtener la fecha exacta generada en BD para devolver el comprobante completo
    const [cabeceraRows] = await conn.query(
      'SELECT id, fecha, total, usuario_id FROM facturas WHERE id = ?',
      [facturaId]
    );

    return {
      ...cabeceraRows[0],
      items: itemsProcesados,
      alertas_stock: alertasStock
    };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

/**
 * Lista las facturas emitidas por el usuario con un resumen de ítems y unidades.
 */
export const listarFacturasPorUsuario = async (usuarioId) => {
  const [filas] = await pool.query(
    `SELECT f.id, f.fecha, f.total,
            COUNT(fp.id) AS cantidad_items,
            COALESCE(SUM(fp.cantidad), 0) AS unidades_vendidas
     FROM facturas f
     LEFT JOIN factura_productos fp ON fp.factura_id = f.id
     WHERE f.usuario_id = ?
     GROUP BY f.id
     ORDER BY f.fecha DESC, f.id DESC`,
    [usuarioId]
  );
  return filas;
};

/**
 * Obtiene la cabecera de una factura junto con el detalle de los productos vendidos.
 */
export const obtenerFacturaConDetalle = async (facturaId, usuarioId) => {
  const [facturas] = await pool.query(
    `SELECT id, fecha, total, usuario_id
     FROM facturas
     WHERE id = ? AND usuario_id = ?`,
    [facturaId, usuarioId]
  );

  const factura = facturas[0];
  if (!factura) {
    return null;
  }

  const [items] = await pool.query(
    `SELECT fp.id, fp.producto_id, p.nombre AS producto_nombre,
            fp.cantidad, fp.precio_unitario, fp.subtotal
     FROM factura_productos fp
     INNER JOIN productos p ON fp.producto_id = p.id
     WHERE fp.factura_id = ?
     ORDER BY fp.id ASC`,
    [facturaId]
  );

  return {
    ...factura,
    items
  };
};
