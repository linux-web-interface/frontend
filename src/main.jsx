import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { DirectoryProvider } from "./contexts/DirectoryContext.jsx";
import { FinderProvider } from "./contexts/FinderContext.jsx";
import { EditorProvider } from "./contexts/EditorContext.jsx";

createRoot(document.getElementById("root")).render(
  <DirectoryProvider>
    <FinderProvider>
      <EditorProvider>
        <App />
      </EditorProvider>
    </FinderProvider>
  </DirectoryProvider>,
);
