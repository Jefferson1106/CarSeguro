const { getPool } = require('../../../Infraestructura/database/Postgres');
const campos = 'id AS _id, nombre, correo, id_rol, creado_en';
class UsuarioRepositoryPostgres {
  async rolExiste(id) { const r = await getPool().query('SELECT 1 FROM catalogos WHERE id = $1 AND id BETWEEN 1 AND 999 AND activo = true', [id]); return r.rowCount > 0; }
  async save(u) { const { rows } = await getPool().query('INSERT INTO usuarios (nombre, correo, id_rol, hash_clave, creado_en) VALUES ($1, $2, $3, $4, $5) RETURNING ' + campos, [u.nombre, u.correo, u.id_rol, u.hash_clave, u.creado_en]); return rows[0]; }
  async findAll() { const { rows } = await getPool().query('SELECT ' + campos + ' FROM usuarios ORDER BY id'); return rows; }
  async findById(id) { const { rows } = await getPool().query('SELECT ' + campos + ' FROM usuarios WHERE id = $1', [id]); return rows[0] || null; }
  async update(id, u) { const params = [id, u.nombre, u.correo, u.id_rol]; let query = 'UPDATE usuarios SET nombre = $2, correo = $3, id_rol = $4'; if (u.hash_clave !== undefined) { params.push(u.hash_clave); query += ', hash_clave = $5'; } const { rows } = await getPool().query(query + ' WHERE id = $1 RETURNING ' + campos, params); return rows[0] || null; }
  async deleteById(id) { const r = await getPool().query('DELETE FROM usuarios WHERE id = $1', [id]); return r.rowCount > 0; }
}
module.exports = UsuarioRepositoryPostgres;
