
import "./App.css";
import { useState } from "react";

import MenuBar from "./components/MenuBar";
import Dock from "./components/Dock";
import DesktopIcons from "./components/DesktopIcons";
import Finder from "./components/Finder";
import CodeEditor from "./components/CodeEditor";

import { useDirectory } from "./contexts/DirectoryContext";
import { useFinder } from "./contexts/FinderContext";
import { useEditor } from "./contexts/EditorContext";

function App() {
  const { refreshDirectory } = useDirectory();

  const {
    isFinderOpen,
    setIsFinderOpen,
    isFinderMinimized,
    setIsFinderMinimized,
  } = useFinder();

  const {
    isEditorOpen,
    editingFile,
    closeEditor,
  } = useEditor();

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

      <Dock
        onOpenFinder={() => {
          setIsFinderOpen(true);

          if (isFinderOpen) {
            setIsFinderMinimized((prev) => !prev);
          } else {
            setIsFinderMinimized(false);
          }
        }}
      />
    </div>
  );
}

export default App;
