const rutas = require('./CatalogoRoutes');
const { crearControladorCatalogo } = require('../../../Shared/Infraestructura/ServiceContainer');
module.exports = (app) => app.use('/api/catalogos', rutas(crearControladorCatalogo()));
