class ListarUsuarios { constructor(repo) { this.repo = repo; } async ejecutar(id) { return this.repo.findAll(id); } }
module.exports = ListarUsuarios;
