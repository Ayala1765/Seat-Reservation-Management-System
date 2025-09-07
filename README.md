# Office Reservation System

A full-stack demo project for reserving office desks and meeting rooms. Built with React (client) and Fastify (server), using SQLite for storage.

---

## Features
- Reserve desks and meeting rooms
- View all reservations
- Demo data included (seed script)
- Error handling and clear UI

---

## Folder Structure

```
project/
  client/         # React app
  server/         # Fastify API server
  scripts/        # Seed script
```

---

## Quick Start

### 1. Install dependencies

Open two terminals:

**Server:**
```sh
cd server
npm install
```

**Client:**
```sh
cd client
npm install
```

### 2. Initialize the database with demo data

From the project root:
```sh
node scripts/seed.js
```

### 3. Start the servers

**Server:**
```sh
cd server
node server.js
```

**Client:**
```sh
cd client
npm start
```

- The React app runs at http://localhost:3001 (or another port if 3000 is taken)
- The Fastify API runs at http://localhost:3000
- The React app proxies API requests to the server (see `client/package.json`)

---

## API Endpoints

- `GET /resources` — List all resources (desks, meeting rooms)
- `GET /seats` — List all desk reservations
- `POST /seats/reserve` — Reserve a desk
- `GET /meeting-room` — List all meeting room reservations
- `POST /meeting-room/reserve` — Reserve a meeting room
- `GET /users` — List all users

---

## Notes
- All fetches in the client use relative URLs and will work out-of-the-box with the provided proxy setup.
- Error messages are shown in the UI if any API call fails.
- You can reset demo data by re-running `node scripts/seed.js`.

---

## Submission Checklist
- [x] All routes return demo data and handle errors
- [x] Client fetches point to the correct API
- [x] Project runs with no manual fixes
- [x] All required files exist

---
