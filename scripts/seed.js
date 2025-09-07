// seed.js
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');


// Synchronous seed logic
function runSeed() {
  try {
    // Delete the database file if it exists
    const dbPath = path.join(__dirname, '../server/database.sqlite');
    if (fs.existsSync(dbPath)) {
      fs.unlinkSync(dbPath);
    }

    // Recreate the database and run schema
    const db = new Database(dbPath);
    const schemaPath = path.join(__dirname, '../server/config/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schema);

    // Insert demo users
    const userIds = [];
    const demoUsers = [
      { name: 'Test User', email: 'test@example.com' },
      { name: 'Alice Example', email: 'alice@example.com' },
      { name: 'Bob Example', email: 'bob@example.com' }
    ];
    for (const u of demoUsers) {
      const stmt = db.prepare('INSERT INTO users (name, email) VALUES (?, ?)');
      const info = stmt.run(u.name, u.email);
      userIds.push(info.lastInsertRowid);
    }

    // Insert demo seats
    const seatIds = [];
    const demoSeats = [
      { name: 'Seat A', type: 'SEAT' },
      { name: 'Seat B', type: 'SEAT' },
      { name: 'Seat C', type: 'SEAT' }
    ];
    for (const s of demoSeats) {
      const stmt = db.prepare('INSERT INTO resources (name, type) VALUES (?, ?)');
      const info = stmt.run(s.name, s.type);
      seatIds.push(info.lastInsertRowid);
    }

    // Insert demo meeting room
    const stmtRoom = db.prepare('INSERT INTO resources (name, type) VALUES (?, ?)');
    const roomInfo = stmtRoom.run('Meeting Room 1', 'MEETING_ROOM');
    const meetingRoomId = roomInfo.lastInsertRowid;

    // Insert demo seat reservations
    if (seatIds.length >= 3 && userIds.length >= 3) {
      const stmtRes = db.prepare('INSERT INTO seat_reservations (seat_id, user_id, date) VALUES (?, ?, ?)');
      stmtRes.run(seatIds[0], userIds[0], '2025-09-05');
      stmtRes.run(seatIds[1], userIds[1], '2025-09-06');
      stmtRes.run(seatIds[2], userIds[2], '2025-09-07');
    }

    // Insert demo meeting room reservations
    if (meetingRoomId && userIds.length >= 3) {
      const stmtMeet = db.prepare('INSERT INTO meeting_room_reservations (user_id, date, start_time, end_time) VALUES (?, ?, ?, ?)');
      stmtMeet.run(userIds[0], '2025-09-05', '10:00', '11:00');
      stmtMeet.run(userIds[1], '2025-09-06', '12:00', '13:00');
      stmtMeet.run(userIds[2], '2025-09-07', '14:00', '15:00');
    }

    console.log('✅ Seed data inserted successfully');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error inserting seed data:', err);
    process.exit(1);
  }
}

runSeed();
