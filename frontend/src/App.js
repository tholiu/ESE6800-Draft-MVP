import React, { useState } from 'react';
import MapEditor from './MapEditor';
import TaskMatcher from './TaskMatcher';
import './App.css';

const PAGES = {
  MAP: 'map',
  TASKS: 'tasks',
};

export default function App() {
  const [page, setPage] = useState(PAGES.MAP);

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">Zero Train Robotics</span>
          </div>
          <span className="header-divider">|</span>
          <span className="header-subtitle">Infrastructure Manager Portal</span>
        </div>
        <nav className="header-nav">
          <button
            className={`nav-btn ${page === PAGES.MAP ? 'active' : ''}`}
            onClick={() => setPage(PAGES.MAP)}
          >
            Map Editor
          </button>
          <button
            className={`nav-btn ${page === PAGES.TASKS ? 'active' : ''}`}
            onClick={() => setPage(PAGES.TASKS)}
          >
            Task Matching
          </button>
        </nav>
      </header>

      {page === PAGES.MAP ? <MapEditor /> : <TaskMatcher />}
    </div>
  );
}
