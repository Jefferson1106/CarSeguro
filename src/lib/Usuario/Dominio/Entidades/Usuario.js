const validator = require('validator');
class Usuario {
  constructor({ nombre, correo, id_rol }) {
    const error = mensaje => Object.assign(new Error(mensaje), { statusCode: 400 });
    if (typeof nombre !== 'string' || !nombre.trim()) throw error('El nombre es requerido');
    if (typeof correo !== 'string' || !validator.isEmail(correo.trim())) throw error('Correo invalido');
    if (!Number.isInteger(id_rol) || id_rol < 1 || id_rol > 999) throw error('El id_rol debe ser un entero entre 1 y 999');
    Object.assign(this, { nombre: nombre.trim(), correo: correo.trim().toLowerCase(), id_rol });
  }
}
module.exports = Usuario;
