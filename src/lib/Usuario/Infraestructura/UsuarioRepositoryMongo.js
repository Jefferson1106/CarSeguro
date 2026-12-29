const { ObjectId } = require('mongodb');
const { getDb } = require('../../../Infraestructura/database/Mongo');
const proyeccion = { hash_clave: 0 };
class UsuarioRepositoryMongo {
  get coleccion() { return getDb().collection('usuarios'); }
  async rolExiste(id) { return Boolean(await getDb().collection('catalogos').findOne({ _id: id, activo: true })); }
  async save(usuario) { const r = await this.coleccion.insertOne(usuario); return this.findById(r.insertedId.toString()); }
  async findAll() { return this.coleccion.find({}, { projection: proyeccion }).toArray(); }
  async findById(id) { return this.coleccion.findOne({ _id: new ObjectId(id) }, { projection: proyeccion }); }
  async update(id, usuario) { const r = await this.coleccion.updateOne({ _id: new ObjectId(id) }, { $set: usuario }); return r.matchedCount ? this.findById(id) : null; }
  async deleteById(id) { return (await this.coleccion.deleteOne({ _id: new ObjectId(id) })).deletedCount > 0; }
}
module.exports = UsuarioRepositoryMongo;
