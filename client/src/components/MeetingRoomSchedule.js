import React, { useState, useEffect } from 'react';
import ReservationForm from './ReservationForm';
import ErrorMessage from './ErrorMessage';

function MeetingRoomSchedule() {
  const [rooms, setRooms] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [error, setError] = useState(null);
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    fetch('/resources?type=meeting_room')
      .then(res => res.json())
      .then(setRooms)
      .catch(() => setError('Failed to load meeting rooms'));

    fetch('/meeting-room')
      .then(res => res.json())
      .then(data => {
        // במידה והשרת מחזיר אובייקט עם reservations
        setReservations(Array.isArray(data) ? data : data.reservations || []);
      })
      .catch(() => setError('Failed to load reservations'));
  }, [refresh]);

  const handleCreate = (data) => {
    // Convert camelCase to snake_case for server
    const payload = {
      user_id: data.userId,
      date: data.date,
      start_time: data.start_time || data.time,
      end_time: data.end_time || data.time
    };
    fetch('/meeting-room/reserve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.ok ? res.json() : res.json().then(e => Promise.reject(e)))
      .then(() => { setRefresh(r => !r); setError(null); })
      .catch(e => setError(e.message || 'Error creating reservation'));
  };

  const handleDelete = (id) => {
    fetch(`/meeting-room/reserve/${id}`, { method: 'DELETE' })
      .then(res => res.ok ? setRefresh(r => !r) : res.json().then(e => Promise.reject(e)))
      .catch(e => setError(e.message || 'Error deleting reservation'));
  };

  return (
    <div>
      <ErrorMessage error={error} />
      <h2>Meeting Room Reservations</h2>
      <ReservationForm resources={rooms} onCreate={handleCreate} type="meeting" />
      <ul>
        {Array.isArray(reservations) && reservations.map(r => (
          <li key={r.id}>
            Room {r.resourceId} reserved by {r.userId} on {r.date} at {r.time}
            <button onClick={() => handleDelete(r.id)}>Cancel</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default MeetingRoomSchedule;
