const pool = require('../config/db');

async function ingestMeter(data) {
  await pool.query(
    `INSERT INTO meter_readings (meter_id, kwh_consumed_ac, voltage, timestamp)
     VALUES ($1, $2, $3, $4)`,
    [data.meterId, data.kwhConsumedAc, data.voltage, data.timestamp]
  );

  await pool.query(
    `INSERT INTO meter_live_status (meter_id, last_kwh_consumed_ac, last_voltage, last_updated_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (meter_id)
     DO UPDATE SET
       last_kwh_consumed_ac = EXCLUDED.last_kwh_consumed_ac,
       last_voltage = EXCLUDED.last_voltage,
       last_updated_at = NOW()`,
    [data.meterId, data.kwhConsumedAc, data.voltage]
  );
}

async function ingestVehicle(data) {
  await pool.query(
    `INSERT INTO vehicle_readings (vehicle_id, soc, kwh_delivered_dc, battery_temp, timestamp)
     VALUES ($1, $2, $3, $4, $5)`,
    [data.vehicleId, data.soc, data.kwhDeliveredDc, data.batteryTemp, data.timestamp]
  );

  await pool.query(
    `INSERT INTO vehicle_live_status (vehicle_id, soc, last_kwh_delivered_dc, battery_temp, last_updated_at)
     VALUES ($1, $2, $3, $4, NOW())
     ON CONFLICT (vehicle_id)
     DO UPDATE SET
       soc = EXCLUDED.soc,
       last_kwh_delivered_dc = EXCLUDED.last_kwh_delivered_dc,
       battery_temp = EXCLUDED.battery_temp,
       last_updated_at = NOW()`,
    [data.vehicleId, data.soc, data.kwhDeliveredDc, data.batteryTemp]
  );
}

module.exports = { ingestMeter, ingestVehicle };
