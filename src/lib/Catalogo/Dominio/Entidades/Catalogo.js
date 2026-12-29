class Catalogo {
  constructor({ _id, nombre, activo }) {
    const invalid = (message) => Object.assign(new Error(message), { statusCode: 400 });
    if (!Number.isInteger(_id) || _id < 1 || _id > 4999) throw invalid('El _id debe ser un entero entre 1 y 4999');
        if (typeof nombre !== 'string' || !nombre.trim()) throw invalid('El nombre es requerido');
    if (typeof activo !== 'boolean') throw invalid('activo debe ser true o false');
    Object.assign(this, { _id, nombre: nombre.trim(), activo });
  }
}
module.exports = Catalogo;
