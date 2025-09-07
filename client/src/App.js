import React, { useState } from 'react';
import Tabs from './components/Tabs';
import DeskCalendar from './components/DeskCalendar';
import MeetingRoomSchedule from './components/MeetingRoomSchedule';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('desks');

  return (
    <div className="app-container">
      <h1>Office Reservation System</h1>
      <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
      {activeTab === 'desks' ? <DeskCalendar /> : <MeetingRoomSchedule />}
    </div>
  );
}

export default App;
