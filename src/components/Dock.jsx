import "./Dock.css";

function Dock({ onOpenFinder, onOpenTerminal }) {
  return (
    <div className="dock-container">
      <div className="dock">
        <div
          className="dock-item"
          title="Finder"
          onClick={onOpenFinder}
        >
          📁
        </div>

        <div
          className="dock-item"
          title="Terminal"
          onClick={onOpenTerminal}
        >
          {">_"}
        </div>

        <div className="dock-item" title="Settings">
          ⚙️
        </div>
      </div>
    </div>
  );
}

export default Dock;