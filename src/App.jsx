import "./App.css";

import MenuBar from "./components/MenuBar";
import Dock from "./components/Dock";
import DesktopIcons from "./components/DesktopIcons";
import Finder from "./components/Finder";
import CodeEditor from "./components/CodeEditor";
import Terminal from "./components/Terminal";

import { useDirectory } from "./contexts/DirectoryContext";
import { useFinder } from "./contexts/FinderContext";
import { useEditor } from "./contexts/EditorContext";
import { useTerminal } from "./contexts/TerminalContext";

function App() {
  const { refreshDirectory } = useDirectory();

  const {
    isOpen,
    setIsOpen,
    isMinimized,
    setIsMinimized,
    isFullscreen,
    toggleFullscreen,
    closeTerminal,
  } = useTerminal();

  const {
    isFinderOpen,
    setIsFinderOpen,
    isFinderMinimized,
    setIsFinderMinimized,
  } = useFinder();

  const { isEditorOpen, editingFile, closeEditor } = useEditor();

  const handleEditorSaved = async () => {
    try {
      await refreshDirectory();
    } catch (error) {
      console.error("Gagal memperbarui direktori:", error);
    }
  };

  return (
    <div className="desktop">
      <MenuBar />

      <DesktopIcons />

      {/* FINDER */}
      {isFinderOpen && (
        <Finder
          onClose={() => {
            setIsFinderOpen(false);
            setIsFinderMinimized(false);
          }}
          onMinimize={() => setIsFinderMinimized(true)}
          isMinimized={isFinderMinimized}
        />
      )}

      {/* CODE EDITOR */}
      {isEditorOpen && (
        <CodeEditor
          file={editingFile}
          onClose={closeEditor}
          onSaved={handleEditorSaved}
        />
      )}

      {/* TERMINAL */}
      {isOpen && (
        <Terminal
          onClose={closeTerminal}
          onMinimize={() => setIsMinimized(true)}
          isMinimized={isMinimized}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
        />
      )}

      <Dock
        onOpenFinder={() => {
          if (isFinderOpen) {
            setIsFinderMinimized((prev) => !prev);
          } else {
            setIsFinderOpen(true);
            setIsFinderMinimized(false);
          }
        }}
        onOpenTerminal={() => {
          if (isOpen) {
            setIsMinimized((prev) => !prev);
          } else {
            setIsOpen(true);
            setIsMinimized(false);
          }
        }}
      />
    </div>
  );
}

export default App;
