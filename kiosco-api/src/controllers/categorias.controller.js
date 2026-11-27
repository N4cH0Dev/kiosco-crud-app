import * as categoriasModel from '../models/categorias.model.js';

const parsearId = (idParam) => {
  const id = Number(idParam);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const validarNombre = (nombre) => {
  const limpio = typeof nombre === 'string' ? nombre.trim() : '';
  if (!limpio) {
    return { error: 'El nombre de la categoría es obligatorio' };
  }
  if (limpio.length > 100) {
    return { error: 'El nombre de la categoría no puede superar los 100 caracteres' };
  }
  return { nombre: limpio };
};

/**
 * GET /api/categorias
 */
export const listar = async (req, res, next) => {
  try {
    const categorias = await categoriasModel.listarPorUsuario(req.usuario.id);
    return res.status(200).json(categorias);
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/categorias
 */
export const crear = async (req, res, next) => {
  try {
    const { error, nombre } = validarNombre(req.body.nombre);
    if (error) {
      return res.status(400).json({ error });
    }

    const creada = await categoriasModel.crear({
      nombre,
      usuarioId: req.usuario.id
    });

    return res.status(201).json(creada);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ya existe una categoría con ese nombre' });
    }
    return next(error);
  }
};

/**
 * PUT /api/categorias/:id
 */
export const actualizar = async (req, res, next) => {
  try {
    const id = parsearId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de categoría inválido' });
    }

    const { error, nombre } = validarNombre(req.body.nombre);
    if (error) {
      return res.status(400).json({ error });
    }

    const actualizada = await categoriasModel.actualizar(id, req.usuario.id, { nombre });
    if (!actualizada) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }

    return res.status(200).json(actualizada);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ya existe una categoría con ese nombre' });
    }
    return next(error);
  }
};

/**
 * DELETE /api/categorias/:id
 */
export const eliminar = async (req, res, next) => {
  try {
    const id = parsearId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de categoría inválido' });
    }

    const eliminada = await categoriasModel.eliminar(id, req.usuario.id);
    if (!eliminada) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }

    return res.status(204).send();
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        error: 'No se puede eliminar la categoría porque tiene productos asociados'
      });
    }
    return next(error);
  }
};
