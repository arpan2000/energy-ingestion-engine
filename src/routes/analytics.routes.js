const express = require('express');
const { performance } = require('../controllers/analytics.controller');

const router = express.Router();

router.get('/analytics/performance/:vehicleId', performance);

module.exports = router;
