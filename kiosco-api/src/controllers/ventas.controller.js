import * as ventasModel from '../models/ventas.model.js';

const parsearId = (idParam) => {
  const id = Number(idParam);
  return Number.isInteger(id) && id > 0 ? id : null;
};

/**
 * POST /api/ventas
 * Registra una venta validando el carrito y ejecutando la transacción en el modelo.
 */
export const crear = async (req, res, next) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        error: 'La venta debe contener al menos un producto'
      });
    }

    const itemsNormalizados = [];
    for (const item of items) {
      const productoId = parsearId(item.producto_id);
      const cantidad = Number(item.cantidad);

      if (!productoId || !Number.isInteger(cantidad) || cantidad <= 0) {
        return res.status(400).json({
          error: 'Cada ítem debe incluir un producto_id válido y una cantidad entera mayor a 0'
        });
      }

      itemsNormalizados.push({
        producto_id: productoId,
        cantidad
      });
    }

    const factura = await ventasModel.crearVenta({
      usuarioId: req.usuario.id,
      items: itemsNormalizados
    });

    return res.status(201).json(factura);
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/ventas
 * Retorna el historial de facturas del usuario autenticado.
 */
export const listar = async (req, res, next) => {
  try {
    const facturas = await ventasModel.listarFacturasPorUsuario(req.usuario.id);
    return res.status(200).json(facturas);
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/ventas/:id
 * Retorna la cabecera y los ítems desglosados de una factura específica.
 */
export const obtenerDetalle = async (req, res, next) => {
  try {
    const id = parsearId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de factura inválido' });
    }

    const factura = await ventasModel.obtenerFacturaConDetalle(id, req.usuario.id);
    if (!factura) {
      return res.status(404).json({ error: 'Factura no encontrada' });
    }

    return res.status(200).json(factura);
  } catch (error) {
    return next(error);
  }
};
