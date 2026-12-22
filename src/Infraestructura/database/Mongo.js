async function connection() {
  throw new Error("La conexion a MongoDB aun no ha sido configurada");
}

async function disconnect() {}

module.exports = { connection, disconnect };
