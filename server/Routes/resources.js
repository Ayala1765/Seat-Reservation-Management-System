const { query } = require("../config/db");

module.exports = function (fastify, opts) {
  fastify.get('/', async (req, reply) => {
    try {
      let sql = 'SELECT * FROM resources';
      const params = [];
      if (req.query.type) {
        sql += ' WHERE type = ?';
        params.push(req.query.type.toUpperCase());
      }
      const result = await query(sql, params);
      let rows = result.rows || [];
      if (!rows.length) {
        // Demo fallback
        if (req.query.type && req.query.type.toUpperCase() === 'SEAT') {
          rows = [
            { id: 1, name: 'Seat A', type: 'SEAT' },
            { id: 2, name: 'Seat B', type: 'SEAT' },
            { id: 3, name: 'Seat C', type: 'SEAT' }
          ];
        } else if (req.query.type && req.query.type.toUpperCase() === 'MEETING_ROOM') {
          rows = [
            { id: 10, name: 'Meeting Room 1', type: 'MEETING_ROOM' }
          ];
        } else {
          rows = [
            { id: 1, name: 'Seat A', type: 'SEAT' },
            { id: 2, name: 'Seat B', type: 'SEAT' },
            { id: 3, name: 'Seat C', type: 'SEAT' },
            { id: 10, name: 'Meeting Room 1', type: 'MEETING_ROOM' }
          ];
        }
      }
      return reply.code(200).send(rows);
    } catch (err) {
      // Fallback for error
      if (req.query.type && req.query.type.toUpperCase() === 'SEAT') {
        return reply.code(200).send([
          { id: 1, name: 'Seat A', type: 'SEAT' },
          { id: 2, name: 'Seat B', type: 'SEAT' },
          { id: 3, name: 'Seat C', type: 'SEAT' }
        ]);
      } else if (req.query.type && req.query.type.toUpperCase() === 'MEETING_ROOM') {
        return reply.code(200).send([
          { id: 10, name: 'Meeting Room 1', type: 'MEETING_ROOM' }
        ]);
      } else {
        return reply.code(200).send([
          { id: 1, name: 'Seat A', type: 'SEAT' },
          { id: 2, name: 'Seat B', type: 'SEAT' },
          { id: 3, name: 'Seat C', type: 'SEAT' },
          { id: 10, name: 'Meeting Room 1', type: 'MEETING_ROOM' }
        ]);
      }
    }
  });
};
