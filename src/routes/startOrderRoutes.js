const express = require('express');
const router = express.Router();
const { createStartOrder } = require('../controllers/startOrderController');

router.post('/', createStartOrder);

module.exports = router;
