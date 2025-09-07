// db.js
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// קובץ DB
const dbPath = path.join(__dirname, '../database.sqlite');
const db = new Database(dbPath);

// לוודא ש־FOREIGN KEYS פעילים
db.pragma('foreign_keys = ON');

// הרצת schema.sql אם קיים
const schemaPath = path.join(__dirname, 'schema.sql');
if (fs.existsSync(schemaPath)) {
  const schema = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schema);
}

function flattenParams(params) {
  // אם נשלח מערך בתוך מערך, "לשטח" אותו
  return params.flat();
}

module.exports = {
  query(sql, params = []) {
    sql = sql.trim();
    const stmt = db.prepare(sql);
    const flatParams = flattenParams(params);

    if (/^select/i.test(sql)) {
      // SELECT מחזיר שורות
      return { rows: stmt.all(flatParams) };
    } else {
      // INSERT, UPDATE, DELETE מחזירים מידע על השינויים
      const info = stmt.run(flatParams);
      return { lastInsertRowid: info.lastInsertRowid, changes: info.changes };
    }
  }
};
