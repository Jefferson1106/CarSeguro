const { getDb } = require('../../../Infraestructura/database/Mongo');
class CatalogoRepositoryMongo {
  get coleccion() { return getDb().collection('catalogos'); }
  async nextId(grupo, min, max) {
    const ultimo = await this.coleccion.find({ _id: { $gte: min, $lte: max } }).sort({ _id: -1 }).limit(1).next();
    const contadores = getDb().collection('contadores_catalogos');
    // $max permite adoptar registros existentes sin reducir un contador ya avanzado.
    const filtro = { _id: grupo };
    const ajuste = { $max: { secuencia: ultimo ? ultimo._id : min - 1 } };
    try { await contadores.updateOne(filtro, ajuste, { upsert: true }); }
    catch (error) { if (error.code !== 11000) throw error; await contadores.updateOne(filtro, ajuste); }
    const contador = await contadores.findOneAndUpdate({ _id: grupo, secuencia: { $lt: max } }, { $inc: { secuencia: 1 } }, { returnDocument: 'after' });
    if (!contador) throw Object.assign(new Error('Se agotaron los IDs para este grupo'), { statusCode: 409 });
    return contador.secuencia;
  }
  async save(catalogo) { await this.coleccion.insertOne({ ...catalogo }); return catalogo; }
  async findAll() { return this.coleccion.find().toArray(); }
  async findById(id) { return this.coleccion.findOne({ _id: id }); }
  async update(id, catalogo) { const r = await this.coleccion.updateOne({ _id: id }, { $set: { nombre: catalogo.nombre, activo: catalogo.activo } }); return r.matchedCount ? catalogo : null; }
  async deleteById(id) { return (await this.coleccion.deleteOne({ _id: id })).deletedCount > 0; }
}
module.exports = CatalogoRepositoryMongo;
