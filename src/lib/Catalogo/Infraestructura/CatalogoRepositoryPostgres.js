const { getPool } = require('../../../Infraestructura/database/Postgres');
const secuencias = { rol: 'catalogo_rol_seq', accion: 'catalogo_accion_seq', estado: 'catalogo_estado_seq', tipo: 'catalogo_tipo_seq', componente: 'catalogo_componente_seq' };
class CatalogoRepositoryPostgres {
  async nextId(grupo) { const secuencia = secuencias[grupo]; if (!secuencia) throw Object.assign(new Error('Grupo invalido'), { statusCode: 400 }); const { rows } = await getPool().query('SELECT nextval($1::regclass)::integer AS id', [secuencia]); return rows[0].id; }
  async save(c) { const { rows } = await getPool().query('INSERT INTO catalogos (id, nombre, activo) VALUES ($1, $2, $3) RETURNING id AS _id, nombre, activo', [c._id, c.nombre, c.activo]); return rows[0]; }
  async findAll() { const { rows } = await getPool().query('SELECT id AS _id, nombre, activo FROM catalogos ORDER BY id'); return rows; }
  async findById(id) { const { rows } = await getPool().query('SELECT id AS _id, nombre, activo FROM catalogos WHERE id = $1', [id]); return rows[0] || null; }
  async update(id, c) { const { rows } = await getPool().query('UPDATE catalogos SET nombre = $2, activo = $3 WHERE id = $1 RETURNING id AS _id, nombre, activo', [id, c.nombre, c.activo]); return rows[0] || null; }
  async deleteById(id) { const r = await getPool().query('DELETE FROM catalogos WHERE id = $1', [id]); return r.rowCount > 0; }
}
module.exports = CatalogoRepositoryPostgres;
