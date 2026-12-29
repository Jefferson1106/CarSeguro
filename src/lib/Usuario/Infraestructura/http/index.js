const rutas = require('./UsuarioRoutes');
const { crearControladorUsuario } = require('../../../Shared/Infraestructura/ServiceContainer');
module.exports = app => app.use('/api/usuarios', rutas(crearControladorUsuario()));
