const buildApp = require("./app");
const { connection, disconnect } = require("./Infraestructura/database/Mongo");

const port = Number(process.env.PORT) || 3977;

async function start() {
  const db = await connection();
  console.log("Conectado a MongoDB, base de datos: " + db.databaseName);

  const server = buildApp().listen(port, () => {
    console.log("Servidor ejecutandose en el puerto " + port);
  });

  const cerrar = () => {
    server.close(async () => {
      await disconnect();
      process.exit(0);
    });
  };
  process.once("SIGINT", cerrar);
  process.once("SIGTERM", cerrar);
}

start().catch((error) => {
  console.error("No se pudo iniciar el servidor:", error.message);
  process.exit(1);
});
