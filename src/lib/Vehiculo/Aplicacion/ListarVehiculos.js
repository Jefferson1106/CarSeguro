class ListarVehiculos {
  constructor(repositorio) { this.repositorio = repositorio; }

  async ejecutar() {
    return this.repositorio.findAll();
  }
}

module.exports = ListarVehiculos;