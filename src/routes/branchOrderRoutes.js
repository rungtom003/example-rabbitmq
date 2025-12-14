const express = require('express');
const router = express.Router();
const { createBranchOrder } = require('../controllers/branchOrderController');

router.post('/', createBranchOrder);

module.exports = router;
