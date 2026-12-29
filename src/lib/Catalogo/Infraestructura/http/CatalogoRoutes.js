const express = require('express');
module.exports = (controller) => { const router = express.Router(); router.post('/', controller.crear); router.get('/', controller.listar); router.get('/:id', controller.obtener); router.put('/:id', controller.actualizar); router.delete('/:id', controller.eliminar); return router; };
