const Repositorio = require('../../Catalogo/Infraestructura/CatalogoRepositoryPostgres');
const Controlador = require('../../Catalogo/Infraestructura/http/CatalogoController');
const Crear = require('../../Catalogo/Aplicacion/CrearCatalogo');
const Listar = require('../../Catalogo/Aplicacion/ListarCatalogos');
const Obtener = require('../../Catalogo/Aplicacion/ObtenerCatalogoPorId');
const Actualizar = require('../../Catalogo/Aplicacion/ActualizarCatalogo');
const Eliminar = require('../../Catalogo/Aplicacion/EliminarCatalogo');
function crearControladorCatalogo() { const repo = new Repositorio(); return new Controlador({ crear: new Crear(repo), listar: new Listar(repo), obtener: new Obtener(repo), actualizar: new Actualizar(repo), eliminar: new Eliminar(repo) }); }
function crearControladorUsuario() {
  const Repo = require('../../Usuario/Infraestructura/UsuarioRepositoryPostgres');
  const Controller = require('../../Usuario/Infraestructura/http/UsuarioController');
  const repo = new Repo();
  return new Controller({ crear: new (require('../../Usuario/Aplicacion/CrearUsuario'))(repo), listar: new (require('../../Usuario/Aplicacion/ListarUsuarios'))(repo), obtener: new (require('../../Usuario/Aplicacion/ObtenerUsuarioPorId'))(repo), actualizar: new (require('../../Usuario/Aplicacion/ActualizarUsuario'))(repo), eliminar: new (require('../../Usuario/Aplicacion/EliminarUsuario'))(repo) });
}
function crearControladorVehiculo() {
  const Repo = require('../../Vehiculo/Infraestructura/VehiculoRepositoryPostgres');
  const Controller = require('../../Vehiculo/Infraestructura/http/VehiculoController');
  const CrearVehiculo = require('../../Vehiculo/Aplicacion/CrearVehiculo');
  const ListarVehiculos = require('../../Vehiculo/Aplicacion/ListarVehiculos');
  const ObtenerVehiculoPorId = require('../../Vehiculo/Aplicacion/ObtenerVehiculoPorId');
  const ActualizarVehiculo = require('../../Vehiculo/Aplicacion/ActualizarVehiculo');
  const ArchivarVehiculo = require('../../Vehiculo/Aplicacion/ArchivarVehiculo');

  const repo = new Repo();
  return new Controller({
    crear: new CrearVehiculo(repo),
    listar: new ListarVehiculos(repo),
    obtener: new ObtenerVehiculoPorId(repo),
    actualizar: new ActualizarVehiculo(repo),
    archivar: new ArchivarVehiculo(repo),
  });
}

module.exports = { crearControladorCatalogo, crearControladorUsuario, crearControladorVehiculo };