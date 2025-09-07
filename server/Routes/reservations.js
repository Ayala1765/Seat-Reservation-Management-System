const { query } = require('../config/db');

module.exports = async function (fastify, opts) {
  fastify.get('/', async (req, reply) => {
    try {
      const result = await query('SELECT * FROM seat_reservations', []);
      return reply.code(200).send(result.rows || []);
    } catch (err) {
      return reply.code(500).send({ error: 'Failed to load reservations' });
    }
  });

  fastify.post('/', async (req, reply) => {
    const { seat_id, user_id, date } = req.body;
    if (!seat_id || !user_id || !date) return reply.code(400).send({ error: 'Missing fields' });
    try {
      const result = await query('INSERT INTO seat_reservations (seat_id, user_id, date) VALUES (?, ?, ?) RETURNING *', [seat_id, user_id, date]);
      return reply.code(201).send(result.rows[0]);
    } catch (err) {
      return reply.code(500).send({ error: 'Failed to create reservation' });
    }
  });
};
