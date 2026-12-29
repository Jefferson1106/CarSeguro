class EliminarCatalogo {
  constructor(repositorio) { this.repositorio = repositorio; }
  async ejecutar(data) { return this.repositorio.deleteById(data); }
}
module.exports = EliminarCatalogo;
