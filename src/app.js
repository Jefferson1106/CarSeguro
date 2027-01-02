const express = require("express");
const cors = require("cors");

function buildApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  require('./lib/Catalogo/Infraestructura/http')(app);
  require('./lib/Usuario/Infraestructura/http')(app);
  require('./lib/Vehiculo/Infraestructura/http')(app);

  app.use((req, res) => res.status(404).json({ message: "Ruta no encontrada" }));

  app.use((err, req, res, next) => {
    if (err.code === '23503') return res.status(409).json({ message: 'El registro esta relacionado con otros datos o la referencia no existe' });
    if (err.code === '23505') return res.status(409).json({ message: 'Ya existe un registro con ese identificador o valor unico' });
    if (err.code === 11000) return res.status(409).json({ message: 'Ya existe un registro con ese identificador o valor unico' });
    console.error(err);
    res.status(err.statusCode || 500).json({
      message: err.message || "Error interno del servidor",
    });
  });

  return app;
}

module.exports = buildApp;
