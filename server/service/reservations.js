

async function checkOverlap(date, start, end) {
  const res = await query(
    `SELECT 1 FROM meeting_room_reservations
     WHERE date=$1 AND NOT ($3 <= start_time OR $2 >= end_time)`,
    [date, start, end]
  );
  return res.rows.length > 0;
}

module.exports = { checkOverlap };

const { query } = require('../config/db');
