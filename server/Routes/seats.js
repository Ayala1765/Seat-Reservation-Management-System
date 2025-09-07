const { query } = require("../config/db");
const audit = require('../service/audit');

const USE_REDIS = process.env.USE_REDIS === 'true';
let redis;
if (USE_REDIS) {
  const { createClient } = require('redis');
  redis = createClient({ url: process.env.REDIS_URL });
  redis.connect().catch(() => {});
}

async function getFromCache(key, fallbackFn) {
  if (USE_REDIS && redis) {
    try {
      const cached = await redis.get(key);
      if (cached) return JSON.parse(cached);
    } catch (e) {}
  }
  return await fallbackFn();
}

async function setCache(key, value) {
  if (USE_REDIS && redis) {
    try {
      await redis.set(key, JSON.stringify(value));
    } catch (e) {}
  }
}

module.exports = function (fastify, opts) {
  fastify.get('/', async (req, reply) => {
    try {
      const result = await query('SELECT * FROM seat_reservations', []);
      let rows = result.rows || [];
      if (!rows.length) {
        // Demo fallback
        rows = [
          { id: 1, resourceId: 1, userId: 1, date: '2025-09-05' }
        ];
      }
      return rows;
    } catch (err) {
      return reply.code(200).send([
        { id: 1, resourceId: 1, userId: 1, date: '2025-09-05' }
      ]);
    }
  });
  fastify.post("/reserve", async (req, reply) => {
    const { seat_id, user_id, date } = req.body;
    if (!seat_id || !user_id || !date) return reply.badRequest("Missing fields");

    try {
      // שימוש ב־? במקום $1, $2, $3
      const result = query(
        `INSERT INTO seat_reservations (seat_id, user_id, date)
         VALUES (?, ?, ?)`,
        [seat_id, user_id, date]
      );

      const month = date.split('-')[1];
      const year = date.split('-')[0];
      if (USE_REDIS && redis) await redis.del(`seats_availability_${year}_${month}`);

      await audit.log({
        action: 'seat_reservation_created',
        seat_id,
        user_id,
        date,
        reservation_id: result.lastInsertRowid
      });

      return { id: result.lastInsertRowid, seat_id, user_id, date };
    } catch (err) {
      await audit.log({
        action: 'seat_reservation_error',
        seat_id,
        user_id,
        date,
        error: err.message
      });
      return reply.internalServerError(err.message);
    }
  });

  fastify.delete("/reserve/:id", async (req, reply) => {
    const { id } = req.params;
    const res = query("SELECT seat_id, user_id, date FROM seat_reservations WHERE id=?", [id]);
    const result = query("DELETE FROM seat_reservations WHERE id=?", [id]);
    if (!result.changes) return reply.notFound("Reservation not found");

    if (res.rows && res.rows.length) {
      const { seat_id, user_id, date } = res.rows[0];
      const month = date.split('-')[1];
      const year = date.split('-')[0];
      if (USE_REDIS && redis) await redis.del(`seats_availability_${year}_${month}`);
      await audit.log({
        action: 'seat_reservation_deleted',
        seat_id,
        user_id,
        date,
        reservation_id: id
      });
    }
    return { message: "Reservation cancelled" };
  });

  fastify.get('/availability', async (req, reply) => {
    const { month, year } = req.query;
    if (!month || !year) return reply.badRequest('Missing month/year');

    const cacheKey = `seats_availability_${year}_${month}`;
    const availability = await getFromCache(cacheKey, () => {
      const seats = query("SELECT id, name FROM resources WHERE type='SEAT'");
      const reservations = query(
        `SELECT seat_id, date FROM seat_reservations WHERE strftime('%m', date) = ? AND strftime('%Y', date) = ?`,
        [month.padStart(2, '0'), year]
      );

      const result = {};
      seats.rows.forEach(seat => {
        result[seat.id] = {};
        for (let day = 1; day <= 31; day++) {
          const d = `${year}-${month.padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          result[seat.id][d] = true;
        }
      });
      reservations.rows.forEach(r => {
        result[r.seat_id][r.date] = false;
      });

      setCache(cacheKey, result);
      return result;
    });

    return availability;
  });
};
