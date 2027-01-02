const express = require('express');

module.exports = (controller) => {
  const router = express.Router();

  router.post('/', controller.crear);
  router.get('/', controller.listar);
  // TODO 2: GET    /:id  -> obtener
  router.get('/:id', controller.obtener);
  // TODO 3: PUT    /:id  -> actualizar
  router.put('/:id', controller.actualizar);
  // TODO 4: DELETE /:id  -> archivar
  router.delete('/:id', controller.archivar);
  return router;
};