import React, { useState, useEffect } from 'react';
import ReservationForm from './ReservationForm';
import ErrorMessage from './ErrorMessage';

function DeskCalendar() {
  const [resources, setResources] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [error, setError] = useState(null);
  const [refresh, setRefresh] = useState(false);


  useEffect(() => {
    fetch('/resources?type=SEAT')
      .then(res => {
        if (!res.ok) {
          throw new Error(`Failed with status ${res.status}`);
        }
        return res.json();
      })
      .then(setResources)
      .catch((error) => {
        console.error('Error fetching /resources?type=SEAT:', error);
        setError('Failed to load desks');
      });

    fetch('/seats')
      .then(res => {
        if (!res.ok) {
          throw new Error(`Failed with status ${res.status}`);
        }
        return res.json();
      })
      .then(setReservations)
      .catch((error) => {
        console.error('Error fetching /seats:', error);
        setError('Failed to load reservations');
      });
  }, [refresh]);



  const handleCreate = (data) => {
    // Convert camelCase to snake_case for server
    const payload = {
      seat_id: data.resourceId,
      user_id: data.userId,
      date: data.date
    };
    fetch('/seats/reserve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.ok ? res.json() : res.json().then(e => Promise.reject(e)))
      .then(() => { setRefresh(r => !r); setError(null); })
      .catch(e => setError(e.message || 'Error creating reservation'));
  };

  const handleDelete = (id) => {
    fetch(`/seats/reserve/${id}`, { method: 'DELETE' })
      .then(res => res.ok ? setRefresh(r => !r) : res.json().then(e => Promise.reject(e)))
      .catch(e => setError(e.message || 'Error deleting reservation'));
  };

  // Simple monthly calendar view
  return (
    <div>
      <ErrorMessage error={error} />
      <h2>Desk Reservations</h2>
      <ReservationForm resources={resources} onCreate={handleCreate} type="desk" />
      <ul>
        {reservations.map(r => (
          <li key={r.id}>
            Desk {r.resourceId} reserved by {r.userId} on {r.date}
            <button onClick={() => handleDelete(r.id)}>Cancel</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default DeskCalendar;
