class ObtenerUsuarioPorId { constructor(repo) { this.repo = repo; } async ejecutar(id) { return this.repo.findById(id); } }
module.exports = ObtenerUsuarioPorId;
