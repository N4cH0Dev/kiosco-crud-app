import * as productosModel from '../models/productos.model.js';
import * as categoriasModel from '../models/categorias.model.js';

const parsearId = (idParam) => {
  const id = Number(idParam);
  return Number.isInteger(id) && id > 0 ? id : null;
};

/**
 * Valida y normaliza los campos de entrada de un producto en V2.
 */
const validarProducto = (
  { nombre, precio, stock, stock_minimo, categoria_id },
  { esCreacion = false } = {}
) => {
  const nombreLimpio = typeof nombre === 'string' ? nombre.trim() : '';
  if (!nombreLimpio) {
    return { error: 'El nombre del producto es obligatorio' };
  }
  if (nombreLimpio.length > 200) {
    return { error: 'El nombre no puede superar los 200 caracteres' };
  }

  const categoriaId = parsearId(categoria_id);
  if (!categoriaId) {
    return { error: 'Debe seleccionar una categoría válida' };
  }

  const precioNum = Number(precio);
  if (precio === undefined || precio === '' || Number.isNaN(precioNum) || precioNum < 0) {
    return { error: 'El precio debe ser un número mayor o igual a 0' };
  }

  const stockNum = stock === undefined || stock === '' ? 0 : Number(stock);
  if (!Number.isInteger(stockNum) || stockNum < 0) {
    return { error: 'El stock debe ser un número entero mayor o igual a 0' };
  }

  let stockMinimo;
  if (esCreacion && (stock_minimo === undefined || stock_minimo === '')) {
    stockMinimo = 5;
  } else if (!esCreacion && stock_minimo === undefined) {
    stockMinimo = undefined;
  } else {
    if (
      stock_minimo === null ||
      typeof stock_minimo === 'boolean' ||
      (typeof stock_minimo === 'string' && stock_minimo.trim() === '')
    ) {
      return { error: 'El stock mínimo debe ser un número entero mayor o igual a 0' };
    }
    const stockMinimoNum = Number(stock_minimo);
    if (!Number.isInteger(stockMinimoNum) || stockMinimoNum < 0) {
      return { error: 'El stock mínimo debe ser un número entero mayor o igual a 0' };
    }
    stockMinimo = stockMinimoNum;
  }

  return {
    datos: {
      nombre: nombreLimpio,
      precio: Number(precioNum.toFixed(2)),
      stock: stockNum,
      stockMinimo,
      categoriaId
    }
  };
};

/**
 * GET /api/productos
 */
export const listar = async (req, res, next) => {
  try {
    const productos = await productosModel.listarPorUsuario(req.usuario.id);
    return res.status(200).json(productos);
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/productos/alertas
 */
export const listarAlertas = async (req, res, next) => {
  try {
    const alertas = await productosModel.listarAlertasPorUsuario(req.usuario.id);
    return res.status(200).json(alertas);
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/productos/:id
 */
export const obtenerPorId = async (req, res, next) => {
  try {
    const id = parsearId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de producto inválido' });
    }

    const producto = await productosModel.obtenerPorId(id, req.usuario.id);
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    return res.status(200).json(producto);
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/productos
 */
export const crear = async (req, res, next) => {
  try {
    const { error, datos } = validarProducto(req.body, { esCreacion: true });
    if (error) {
      return res.status(400).json({ error });
    }

    // Verificar que la categoría exista y pertenezca al usuario autenticado
    const categoria = await categoriasModel.obtenerPorId(datos.categoriaId, req.usuario.id);
    if (!categoria) {
      return res.status(404).json({ error: 'La categoría seleccionada no existe' });
    }

    const productoCreado = await productosModel.crear({
      ...datos,
      usuarioId: req.usuario.id
    });

    return res.status(201).json(productoCreado);
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/productos/:id
 */
export const actualizar = async (req, res, next) => {
  try {
    const id = parsearId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de producto inválido' });
    }

    const { error, datos } = validarProducto(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const categoria = await categoriasModel.obtenerPorId(datos.categoriaId, req.usuario.id);
    if (!categoria) {
      return res.status(404).json({ error: 'La categoría seleccionada no existe' });
    }

    const productoActualizado = await productosModel.actualizar(id, req.usuario.id, datos);
    if (!productoActualizado) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    return res.status(200).json(productoActualizado);
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/productos/:id
 */
export const eliminar = async (req, res, next) => {
  try {
    const id = parsearId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de producto inválido' });
    }

    const eliminado = await productosModel.eliminar(id, req.usuario.id);
    if (!eliminado) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    return res.status(204).send();
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        error: 'No se puede eliminar el producto porque forma parte de facturas emitidas'
      });
    }
    return next(error);
  }
};
