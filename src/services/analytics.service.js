const pool = require("../config/db");

async function getPerformance(vehicleId) {
  const vehicleResult = await pool.query(
    `SELECT
      SUM(kwh_delivered_dc) AS total_dc,
      AVG(battery_temp) AS avg_temp
     FROM vehicle_readings
     WHERE vehicle_id = $1
     AND timestamp >= NOW() - INTERVAL '24 hours'`,
    [vehicleId],
  );

  const meterResult = await pool.query(
    `SELECT
      SUM(kwh_consumed_ac) AS total_ac
     FROM meter_readings
     WHERE meter_id = $1
     AND timestamp >= NOW() - INTERVAL '24 hours'`,
    [vehicleId],
  );

  const totalDc = vehicleResult.rows[0].total_dc || 0;
  const totalAc = meterResult.rows[0].total_ac || 0;

  const rawAvgTemp = vehicleResult.rows[0].avg_temp;

  return {
    totalAc,
    totalDc,
    efficiency: totalAc > 0 ? totalDc / totalAc : 0,
    avgBatteryTemp: rawAvgTemp ? Number(rawAvgTemp) : null,
  };
}

module.exports = { getPerformance };
