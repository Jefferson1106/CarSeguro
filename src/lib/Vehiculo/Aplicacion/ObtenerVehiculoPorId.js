class ObtenerVehiculoPorId {
  constructor(repositorio) { this.repositorio = repositorio; }

  async ejecutar(id) {
    return this.repositorio.findById(id);
  }
}

module.exports = ObtenerVehiculoPorId;