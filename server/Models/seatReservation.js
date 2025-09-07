const db = require('../config/db');

module.exports = {
  create(seat_id, user_id, date) {
    try {
      const { lastInsertRowid } = db.query(
        'INSERT INTO seat_reservations (seat_id, user_id, date) VALUES (?, ?, ?)',
        [seat_id, user_id, date]
      );
      return { id: lastInsertRowid };
    } catch (err) {
      if (err.code === 'SQLITE_CONSTRAINT') {
        throw new Error('Double booking detected');
      }
      throw err;
    }
  },

  list() {
    const { rows } = db.query('SELECT * FROM seat_reservations');
    return rows;
  },

  remove(id) {
    db.query('DELETE FROM seat_reservations WHERE id = ?', [id]);
  }
};
