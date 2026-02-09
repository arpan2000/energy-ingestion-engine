const { getPerformance } = require('../services/analytics.service');

async function performance(req, res) {
  const data = await getPerformance(req.params.vehicleId);
  res.json(data);
}

module.exports = { performance };
