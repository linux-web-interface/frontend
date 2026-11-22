import React, { useState, useEffect } from 'react';
import './Desktop.css';
import DesktopIcons from './DesktopIcons';
import logoPeak from './logo-peak.svg';
import gearIcon from './gear.svg';

export default function Desktop() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = now.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const formattedTime = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return (
    <div className="desktop-wrapper">
      {/* Top Bar */}
      <header className="top-bar">
        <div className="top-bar-left">
          <img src={logoPeak} alt="Logo" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
          <button className="top-bar-btn">Desktop</button>
          <button className="top-bar-btn">File</button>
          <button className="top-bar-btn">Edit</button>
          <button className="top-bar-btn">View</button>
          <span className="divider" />
        </div>

        {/* Tanggal & Jam Tengah */}
        <div className="top-bar-center">
          <span>{formattedDate}</span>
          <span>{formattedTime}</span>
        </div>

        {/* Ikon Gear Kanan */}
        <button className="settings-btn" title="Settings">
          <img src={gearIcon} alt="Settings" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
        </button>
      </header>

      {/* Area Kerja Tengah */}
      <main className="desktop-workspace">
        <DesktopIcons />
      </main>

      {/* Bottom Dock */}
      <footer className="dock-container">
        <div className="dock-pill">
          {/* Ikon aplikasi dock bisa ditambahkan di sini */}
        </div>
      </footer>
    </div>
  );
}