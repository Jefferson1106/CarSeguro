const Usuario = require('../Dominio/Entidades/Usuario');
const hashClave = require('./clave');
class CrearUsuario { constructor(repo) { this.repo = repo; } async ejecutar(data) { const usuario = new Usuario(data || {}); if (!await this.repo.rolExiste(usuario.id_rol)) throw Object.assign(new Error('El rol no existe o esta inactivo'), { statusCode: 400 }); const hash_clave = await hashClave(data.clave); return this.repo.save({ ...usuario, hash_clave, creado_en: new Date() }); } }
module.exports = CrearUsuario;
