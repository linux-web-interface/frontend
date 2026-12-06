import React, { useState, useEffect } from 'react';
import { Folder, Terminal as TerminalIcon } from 'lucide-react';
import './Desktop.css';
import DesktopIcons from './DesktopIcons';
import logoPeak from '../assets/logo.svg';
import gearIcon from '../assets/gear.svg';

export default function Desktop({
  onOpenFinder,
  onOpenTerminal,
  onOpenSettings,
  children,
}) {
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
      <header className="top-bar">
        <div className="top-bar-left">
          <img
            src={logoPeak}
            alt="Logo"
            style={{ width: '20px', height: '20px', objectFit: 'contain' }}
          />
          <button className="top-bar-btn">Desktop</button>
          <button className="top-bar-btn">File</button>
          <button className="top-bar-btn">Edit</button>
          <button className="top-bar-btn">View</button>
          <span className="divider" />
        </div>

        <div className="top-bar-center">
          <span>{formattedDate}</span>
          <span>{formattedTime}</span>
        </div>

        <button
          className="settings-btn"
          title="Settings"
          onClick={onOpenSettings}
        >
          <img
            src={gearIcon}
            alt="Settings"
            style={{ width: '20px', height: '20px', objectFit: 'contain' }}
          />
        </button>
      </header>

      <main className="desktop-workspace">
        <DesktopIcons />
        {children}
      </main>

      <footer className="dock-container">
        <div className="dock-pill">
          <button
            className="dock-icon-btn"
            onClick={onOpenFinder}
            title="Finder"
          >
            <Folder size={26} />
          </button>
          <button
            className="dock-icon-btn"
            onClick={onOpenTerminal}
            title="Terminal"
          >
            <TerminalIcon size={26} />
          </button>
        </div>
      </footer>
    </div>
  );
}
