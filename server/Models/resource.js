const db = require('../config/db');

module.exports = {
  list() {
    const { rows } = db.query('SELECT * FROM resources');
    return rows;
  }
};
