import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { DirectoryProvider } from "./contexts/DirectoryContext.jsx";
import { FinderProvider } from "./contexts/FinderContext.jsx";
import { EditorProvider } from "./contexts/EditorContext.jsx";
import { TerminalProvider } from "./contexts/TerminalContext.jsx";

createRoot(document.getElementById("root")).render(
  <DirectoryProvider>
    <FinderProvider>
      <EditorProvider>
        <TerminalProvider>
          <App />
        </TerminalProvider>
      </EditorProvider>
    </FinderProvider>
  </DirectoryProvider>,
);
