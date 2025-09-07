-- טבלת משתמשים
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL
);

-- טבלת משאבים (שולחנות + חדר ישיבות)
CREATE TABLE IF NOT EXISTS resources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL CHECK (type IN ('SEAT', 'MEETING_ROOM')),
    name TEXT NOT NULL
);

-- טבלת רזרבציות שולחנות
CREATE TABLE IF NOT EXISTS seat_reservations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    seat_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    date TEXT NOT NULL, -- SQLite משתמשת ב-TEXT עבור תאריכים
    UNIQUE(seat_id, date),          -- לא ניתן להזמין אותו שולחן פעמיים באותו יום
    UNIQUE(user_id, date),           -- משתמש לא יכול להזמין יותר משולחן אחד באותו יום
    FOREIGN KEY (seat_id) REFERENCES resources(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- טבלת רזרבציות חדר ישיבות
CREATE TABLE IF NOT EXISTS meeting_room_reservations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    CHECK (julianday(end_time) > julianday(start_time)),  -- וידוא שסיום אחרי התחלה
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- יצירת משאב ברירת מחדל: חדר ישיבות
INSERT OR IGNORE INTO resources (type, name)
VALUES ('MEETING_ROOM', 'Meeting Room 1');
