const rutas = require('./VehiculoRoutes');
const { crearControladorVehiculo } = require('../../../Shared/Infraestructura/ServiceContainer');

module.exports = (app) => app.use('/api/vehiculos', rutas(crearControladorVehiculo()));