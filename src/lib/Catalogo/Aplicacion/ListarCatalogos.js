class ListarCatalogos {
  constructor(repositorio) { this.repositorio = repositorio; }
  async ejecutar(data) { return this.repositorio.findAll(); }
}
module.exports = ListarCatalogos;
