const Vehiculo = require('../Dominio/Entidades/Vehiculo');

class ActualizarVehiculo {
  constructor(repositorio) { this.repositorio = repositorio; }

  async ejecutar(id, data) {
    // 1. La entidad valida los datos
    const vehiculo = new Vehiculo(data || {});

    // 2. El propietario debe existir
    if (!await this.repositorio.propietarioExiste(vehiculo.id_propietario)) {
      throw Object.assign(new Error('El propietario no existe'), { statusCode: 400 });
    }

    // 3. Actualiza y devolver el vehículo creado
    return this.repositorio.update(id, vehiculo);
  }
}

module.exports = ActualizarVehiculo;