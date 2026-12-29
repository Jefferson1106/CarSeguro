class EliminarUsuario { constructor(repo) { this.repo = repo; } async ejecutar(id) { return this.repo.deleteById(id); } }
module.exports = EliminarUsuario;
