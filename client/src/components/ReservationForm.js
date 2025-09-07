import React, { useState, useEffect } from 'react';

function ReservationForm({ resources, onCreate, type }) {
  const [userId, setUserId] = useState('');
  const [resourceId, setResourceId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch('/users')
      .then(res => res.json())
      .then(setUsers)
      .catch(() => {});
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Always send snake_case keys for server
    let data;
    if (type === 'meeting') {
      data = {
        userId,
        resourceId,
        date,
        start_time: time,
        end_time: time // for demo, use same value
      };
    } else {
      data = { userId, resourceId, date };
    }
    onCreate(data);
  };

  return (
    <form onSubmit={handleSubmit} className="reservation-form">
      <select value={userId} onChange={e => setUserId(e.target.value)} required>
        <option value="">Select User</option>
        {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
      </select>
      <select value={resourceId} onChange={e => setResourceId(e.target.value)} required>
        <option value="">Select {type === 'desk' ? 'Desk' : 'Room'}</option>
        {resources.map(r => <option key={r.id} value={r.id}>{r.name || r.id}</option>)}
      </select>
      <input type="date" value={date} onChange={e => setDate(e.target.value)} required />
      {type === 'meeting' && (
        <input type="time" value={time} onChange={e => setTime(e.target.value)} required />
      )}
      <button type="submit">Reserve</button>
    </form>
  );
}

export default ReservationForm;
