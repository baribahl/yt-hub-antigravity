import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Download from './pages/Download';
import Transcript from './pages/Transcript';
import History from './pages/History';
import './App.css';

function App() {
    return (
        <Router>
            <div className="app-container">
                <nav className="navbar">
                    <div className="nav-brand">YouTube Hub</div>
                    <ul className="nav-links">
                        <li><Link to="/">Download</Link></li>
                        <li><Link to="/transcript">Transcripts</Link></li>
                        <li><Link to="/history">History</Link></li>
                    </ul>
                </nav>

                <main className="main-content">
                    <Routes>
                        <Route path="/" element={<Download />} />
                        <Route path="/transcript" element={<Transcript />} />
                        <Route path="/history" element={<History />} />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;
