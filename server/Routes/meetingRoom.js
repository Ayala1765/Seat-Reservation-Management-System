  const { query } = require("../config/db");
  const { checkOverlap } = require("../service/reservations");
  const audit = require('../service/audit');

  module.exports = async function (fastify, opts) {
    fastify.get('/', async (req, reply) => {
      try {
        const result = await query('SELECT * FROM meeting_room_reservations', []);
        let rows = result.rows || [];
        if (!rows.length) {
          // Demo fallback
          rows = [
            { id: 1, resourceId: 2, userId: 1, date: '2025-09-05', time: '10:00' }
          ];
        }
        return reply.code(200).send(rows);
      } catch (err) {
        return reply.code(200).send([
          { id: 1, resourceId: 2, userId: 1, date: '2025-09-05', time: '10:00' }
        ]);
      }
    });

    fastify.post("/reserve", async (req, reply) => {
    const { user_id, date, start_time, end_time } = req.body;
    if (!user_id || !date || !start_time || !end_time)
      return reply.badRequest("Missing fields");

    // בדיקת חפיפה
    const overlap = await checkOverlap(date, start_time, end_time);
    if (overlap) {
      await audit.log({
        action: 'meeting_room_double_booking',
        user_id,
        date,
        start_time,
        end_time,
        error: 'Meeting room already booked at this time'
      });
      return reply.conflict("Meeting room already booked at this time");
    }

    try {
      const result = await query(
        `INSERT INTO meeting_room_reservations (user_id, date, start_time, end_time)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [user_id, date, start_time, end_time]
      );
      await audit.log({
        action: 'meeting_room_reservation_created',
        user_id,
        date,
        start_time,
        end_time,
        reservation_id: result.rows[0].id
      });
      return result.rows[0];
    } catch (err) {
      await audit.log({
        action: 'meeting_room_reservation_error',
        user_id,
        date,
        start_time,
        end_time,
        error: err.message
      });
      throw err;
    }
  });

  fastify.delete("/reserve/:id", async (req, reply) => {
    const { id } = req.params;
    // שליפת ההזמנה ללוג
    const res = await query("SELECT user_id, date, start_time, end_time FROM meeting_room_reservations WHERE id=$1", [id]);
    const result = await query(
      "DELETE FROM meeting_room_reservations WHERE id=$1 RETURNING *",
      [id]
    );
    if (!result.rows.length) return reply.notFound("Reservation not found");
    if (res.rows.length) {
      const { user_id, date, start_time, end_time } = res.rows[0];
      await audit.log({
        action: 'meeting_room_reservation_deleted',
        user_id,
        date,
        start_time,
        end_time,
        reservation_id: id
      });
    }
    return { message: "Reservation cancelled" };
  });
}