class IVehiculoRepository {
  async save(vehiculo) { throw new Error('No implementado'); }
  async findAll() { throw new Error('No implementado'); }
  async findById(id) { throw new Error('No implementado'); }
  async update(id, vehiculo) { throw new Error('No implementado'); }
  async archivar(id) { throw new Error('No implementado'); }
  async propietarioExiste(id) { throw new Error('No implementado'); }
}

module.exports = IVehiculoRepository;