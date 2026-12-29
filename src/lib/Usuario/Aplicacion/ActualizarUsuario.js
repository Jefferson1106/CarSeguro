const Usuario = require('../Dominio/Entidades/Usuario');
const hashClave = require('./clave');
class ActualizarUsuario { constructor(repo) { this.repo = repo; } async ejecutar(id, data) { const usuario = new Usuario(data || {}); if (!await this.repo.rolExiste(usuario.id_rol)) throw Object.assign(new Error('El rol no existe o esta inactivo'), { statusCode: 400 }); const cambios = { ...usuario }; if (data.clave !== undefined) cambios.hash_clave = await hashClave(data.clave); return this.repo.update(id, cambios); } }
module.exports = ActualizarUsuario;
