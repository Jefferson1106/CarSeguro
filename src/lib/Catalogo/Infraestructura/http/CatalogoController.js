function idNumerico(valor) {
  if (!/^[1-9]\d*$/.test(valor) || Number(valor) > 4999) throw Object.assign(new Error('El ID debe ser un entero entre 1 y 4999'), { statusCode: 400 });
  return Number(valor);
}
class CatalogoController {
  constructor(casos) { this.casos = casos; }
  crear = async (req, res, next) => { try { res.status(201).json(await this.casos.crear.ejecutar(req.body)); } catch (e) { next(e); } };
  listar = async (req, res, next) => { try { res.json(await this.casos.listar.ejecutar()); } catch (e) { next(e); } };
  obtener = async (req, res, next) => { try { const item = await this.casos.obtener.ejecutar(idNumerico(req.params.id)); if (!item) return res.status(404).json({ message: 'Cat?logo no encontrado' }); res.json(item); } catch (e) { next(e); } };
  actualizar = async (req, res, next) => { try { const item = await this.casos.actualizar.ejecutar(idNumerico(req.params.id), req.body); if (!item) return res.status(404).json({ message: 'Cat?logo no encontrado' }); res.json(item); } catch (e) { next(e); } };
  eliminar = async (req, res, next) => { try { if (!await this.casos.eliminar.ejecutar(idNumerico(req.params.id))) return res.status(404).json({ message: 'Cat?logo no encontrado' }); res.status(204).send(); } catch (e) { next(e); } };
}
module.exports = CatalogoController;
