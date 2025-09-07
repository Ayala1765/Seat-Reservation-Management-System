const db = require('../config/db');

function isOverlap(date, start_time, end_time) {
  const { rows } = db.query(
    `SELECT COUNT(*) as count
     FROM meeting_room_reservations
     WHERE date = ?
       AND NOT (end_time <= ? OR start_time >= ?)`,
    [date, start_time, end_time]
  );
  return rows[0].count > 0;
}

module.exports = {
  create(user_id, date, start_time, end_time) {
    if (isOverlap(date, start_time, end_time)) {
      throw new Error('Time slot overlaps with existing reservation');
    }
    const { lastInsertRowid } = db.query(
      'INSERT INTO meeting_room_reservations (user_id, date, start_time, end_time) VALUES (?, ?, ?, ?)',
      [user_id, date, start_time, end_time]
    );
    return { id: lastInsertRowid };
  },

  list() {
    const { rows } = db.query('SELECT * FROM meeting_room_reservations');
    return rows;
  },

  remove(id) {
    db.query('DELETE FROM meeting_room_reservations WHERE id = ?', [id]);
  }
};
