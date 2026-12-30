function validarId(id) { if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) throw Object.assign(new Error('ID de usuario invalido'), { statusCode: 400 }); return Number(id); }
class UsuarioController {
  constructor(casos) { this.casos = casos; }
  crear = async (req,res,next) => { try { res.status(201).json(await this.casos.crear.ejecutar(req.body)); } catch (e) { next(e); } };
  listar = async (req,res,next) => { try { res.json(await this.casos.listar.ejecutar()); } catch (e) { next(e); } };
  obtener = async (req,res,next) => { try { const u = await this.casos.obtener.ejecutar(validarId(req.params.id)); if (!u) return res.status(404).json({ message: 'Usuario no encontrado' }); res.json(u); } catch (e) { next(e); } };
  actualizar = async (req,res,next) => { try { const u = await this.casos.actualizar.ejecutar(validarId(req.params.id), req.body); if (!u) return res.status(404).json({ message: 'Usuario no encontrado' }); res.json(u); } catch (e) { next(e); } };
  eliminar = async (req,res,next) => { try { if (!await this.casos.eliminar.ejecutar(validarId(req.params.id))) return res.status(404).json({ message: 'Usuario no encontrado' }); res.status(204).send(); } catch (e) { next(e); } };
}
module.exports = UsuarioController;
