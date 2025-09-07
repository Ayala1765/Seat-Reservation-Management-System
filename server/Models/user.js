const db = require('../config/db');

module.exports = {
  create(name, email) {
    const { lastInsertRowid } = db.query(
      'INSERT INTO users (name, email) VALUES (?, ?)',
      [name, email]
    );
    return { id: lastInsertRowid };
  },

  list() {
    const { rows } = db.query('SELECT * FROM users');
    return rows;
  },

  update(id, name, email) {
    db.query('UPDATE users SET name = ?, email = ? WHERE id = ?', [name, email, id]);
  },

  remove(id) {
    db.query('DELETE FROM users WHERE id = ?', [id]);
  }
};
