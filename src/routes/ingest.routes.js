const express = require('express');
const { ingest } = require('../controllers/ingest.controller');

const router = express.Router();

router.post('/ingest', ingest);

module.exports = router;
