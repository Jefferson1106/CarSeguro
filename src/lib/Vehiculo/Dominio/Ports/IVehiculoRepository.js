class IVehiculoRepository {
  async save(vehiculo) { throw new Error('No implementado'); }
  async findAll() { throw new Error('No implementado'); }

  // TODO 1: findById, recibe el id
  async findId(id) { throw new Error('No implementado'); }
  // TODO 2: update, recibe el id y el vehiculo
  async updateVehiculo(id, vehiculo){ throw new Error('No implementado'); }
  // TODO 3: archivar, recibe el id
  async inactiveVehiculo(id){ throw new Error('No implementado'); }
  // TODO 4: propietarioExiste, recibe el id del propietario
  async existPropietario(id_propietario){ throw new Error('No implementado'); }
}

module.exports = IVehiculoRepository;