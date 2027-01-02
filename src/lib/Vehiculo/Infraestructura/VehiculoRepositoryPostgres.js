const { getPool } = require('../../../Infraestructura/database/Postgres');
const IVehiculoRepository = require('../Dominio/Ports/IVehiculoRepository');

const campos = 'id AS _id, id_propietario, placa, numero_chasis, marca, modelo, anio, archivado, creado_en';

class VehiculoRepositoryPostgres extends IVehiculoRepository {
  async save(v) {
    const { rows } = await getPool().query(
      `INSERT INTO vehiculos (id_propietario, placa, numero_chasis, marca, modelo, anio)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING ${campos}`,
      [v.id_propietario, v.placa, v.numero_chasis, v.marca, v.modelo, v.anio]
    );
    return rows[0];
  }

  async findAll() {
    const { rows } = await getPool().query(
      `SELECT ${campos} FROM vehiculos WHERE archivado = false ORDER BY id`
    );
    return rows;
  }

  async findById(id) {
    const { rows } = await getPool().query(
      `SELECT ${campos} FROM vehiculos WHERE id = $1`,
      [id]
    );
    return rows[0] || null;
  }

  async archivar(id) {
    const r = await getPool().query(
      'UPDATE vehiculos SET archivado = true WHERE id = $1 AND archivado = false',
      [id]
    );
    return r.rowCount > 0;
  }

  async update(id, v) {
    const { rows } = await getPool().query(
      `UPDATE vehiculos
       SET id_propietario = $2, placa = $3, numero_chasis = $4, marca = $5, modelo = $6, anio = $7
       WHERE id = $1 AND archivado = false
       RETURNING ${campos}`,
      [id, v.id_propietario, v.placa, v.numero_chasis, v.marca, v.modelo, v.anio]
    );
    return rows[0] || null;
  }

  async propietarioExiste(id) {
    const r = await getPool().query(
      'SELECT 1 FROM usuarios WHERE id = $1',
      [id]
    );
    return r.rowCount > 0;
  }
}

module.exports = VehiculoRepositoryPostgres;