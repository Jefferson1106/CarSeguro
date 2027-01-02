class ArchivarVehiculo {
  constructor(repositorio) { this.repositorio = repositorio; }

  async ejecutar(id) {
    return this.repositorio.archivar(id);
  }
}

module.exports = ArchivarVehiculo;