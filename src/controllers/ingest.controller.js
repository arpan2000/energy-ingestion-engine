const { meterSchema, vehicleSchema } = require('../validators/ingest.validator');
const { ingestMeter, ingestVehicle } = require('../services/ingest.service');

async function ingest(req, res) {
  try {
    if (req.body.type === 'METER') {
      await meterSchema.validateAsync(req.body);
      await ingestMeter(req.body);
    } else if (req.body.type === 'VEHICLE') {
      await vehicleSchema.validateAsync(req.body);
      await ingestVehicle(req.body);
    } else {
      return res.status(400).json({ error: 'Invalid type' });
    }

    res.json({ status: 'success' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { ingest };
