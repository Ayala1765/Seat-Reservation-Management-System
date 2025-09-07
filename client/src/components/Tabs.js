import React from 'react';
import './Tabs.css';

function Tabs({ activeTab, setActiveTab }) {
  return (
    <div className="tabs">
      <button
        className={activeTab === 'desks' ? 'active' : ''}
        onClick={() => setActiveTab('desks')}
      >
        Desks
      </button>
      <button
        className={activeTab === 'meeting' ? 'active' : ''}
        onClick={() => setActiveTab('meeting')}
      >
        Meeting Room
      </button>
    </div>
  );
}

export default Tabs;
