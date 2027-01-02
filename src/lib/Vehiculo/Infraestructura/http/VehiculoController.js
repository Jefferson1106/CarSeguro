function validarId(valor) {
  if (!/^[1-9]\d*$/.test(valor) || Number(valor) > 2147483647) {
    throw Object.assign(new Error('ID de vehiculo invalido'), { statusCode: 400 });
  }
  return Number(valor);
}

class VehiculoController {
  constructor(casos) { this.casos = casos; }

  crear = async (req, res, next) => {
    try {
      const vehiculo = await this.casos.crear.ejecutar(req.body);
      res.status(201).json(vehiculo);
    } catch (e) { next(e); }
  };

  listar = async (req, res, next) => {
    try {
      res.json(await this.casos.listar.ejecutar());
    } catch (e) { next(e); }
  };

  obtener = async (req, res, next) => {
    try {
      const vehiculo = await this.casos.obtener.ejecutar(validarId(req.params.id));
      if (!vehiculo) return res.status(404).json({ message: 'Vehiculo no encontrado' });
      res.json(vehiculo);
    } catch (e) { next(e); }
  };

  // TODO 1: actualizar

  actualizar = async (req, res, next) => {
  try 
    {
        const vehiculo = await this.casos.actualizar.ejecutar(validarId(req.params.id), req.body);
        if (!vehiculo) return res.status(404).json({ message: 'Vehiculo no encontrado' });
        res.json(vehiculo);
        } catch (e) { next(e); }
    };

  archivar = async (req, res, next) => {
    try {
      const archivado = await this.casos.archivar.ejecutar(validarId(req.params.id));
      if (!archivado) return res.status(404).json({ message: 'Vehiculo no encontrado' });
      res.status(204).send();
    } catch (e) { next(e); }
  };
}

module.exports = VehiculoController;