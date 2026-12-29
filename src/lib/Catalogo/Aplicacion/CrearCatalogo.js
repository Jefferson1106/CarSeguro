const Catalogo = require('../Dominio/Entidades/Catalogo');
const rangos = { rol: [1, 999], accion: [1000, 1999], estado: [2000, 2999], tipo: [3000, 3999], componente: [4000, 4999] };
class CrearCatalogo {
  constructor(repositorio) { this.repositorio = repositorio; }
  async ejecutar(data) {
    if (!data || !Object.hasOwn(rangos, data.grupo)) throw Object.assign(new Error('grupo debe ser rol, accion, estado, tipo o componente'), { statusCode: 400 });
    if (data._id !== undefined) throw Object.assign(new Error('El ID se asigna automaticamente'), { statusCode: 400 });
    const [min, max] = rangos[data.grupo];
    // Validar los campos antes de reservar un numero.
    new Catalogo({ ...data, _id: min });
    const id = await this.repositorio.nextId(data.grupo, min, max);
    return this.repositorio.save(new Catalogo({ ...data, _id: id }));
  }
}
module.exports = CrearCatalogo;
