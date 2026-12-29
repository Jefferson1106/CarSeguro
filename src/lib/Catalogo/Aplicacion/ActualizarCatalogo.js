const Catalogo = require('../Dominio/Entidades/Catalogo');
class ActualizarCatalogo {
  constructor(repositorio) { this.repositorio = repositorio; }
  async ejecutar(id, data) { if (data._id !== undefined && data._id !== id) throw Object.assign(new Error('No se puede cambiar el _id'), { statusCode: 400 }); return this.repositorio.update(id, new Catalogo({ ...data, _id: id })); }
}
module.exports = ActualizarCatalogo;
