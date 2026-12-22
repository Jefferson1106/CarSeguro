const buildApp = require("./app");

const port = Number(process.env.PORT) || 3977;
const app = buildApp();

app.listen(port, () => {
  console.log("Servidor ejecutandose en el puerto " + port);
});
