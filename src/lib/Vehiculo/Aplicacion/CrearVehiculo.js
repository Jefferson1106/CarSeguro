const Vehiculo = require('../Dominio/Entidades/Vehiculo');

class CrearVehiculo {
  constructor(repositorio) { this.repositorio = repositorio; }

  async ejecutar(data) {
    // 1. La entidad valida los datos
    const vehiculo = new Vehiculo(data || {});

    // 2. El propietario debe existir
    if (!await this.repositorio.propietarioExiste(vehiculo.id_propietario)) {
      throw Object.assign(new Error('El propietario no existe'), { statusCode: 400 });
    }

    // 3. Guardar y devolver el vehículo creado
    return this.repositorio.save(vehiculo);
  }
}

module.exports = CrearVehiculo;