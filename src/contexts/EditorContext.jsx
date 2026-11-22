
import { createContext, useContext, useState } from "react";

const EditorContext = createContext(null);

export function EditorProvider({ children }) {
  const [editingFile, setEditingFile] = useState(null);

  const openEditor = (file) => {
    if (!file || file.type === "dir") return;

    setEditingFile(file);
  };

  const closeEditor = () => {
    setEditingFile(null);
  };

  const isEditorOpen = editingFile !== null;

  return (
    <EditorContext.Provider
      value={{
        editingFile,
        isEditorOpen,
        openEditor,
        closeEditor,
      }}
    >
      {children}
    </EditorContext.Provider>
  );
}

export function useEditor() {
  const context = useContext(EditorContext);

  if (!context) {
    throw new Error(
      "useEditor harus digunakan di dalam EditorProvider"
    );
  }

  return context;
}
