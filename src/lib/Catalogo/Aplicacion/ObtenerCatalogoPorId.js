class ObtenerCatalogoPorId {
  constructor(repositorio) { this.repositorio = repositorio; }
  async ejecutar(data) { return this.repositorio.findById(data); }
}
module.exports = ObtenerCatalogoPorId;
