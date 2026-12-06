
import { createContext, useContext, useState } from "react";

const TerminalContext = createContext(null);

export function TerminalProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const openTerminal = () => {
    setIsOpen(true);
    setIsMinimized(false);
  };

  const closeTerminal = () => {
    setIsOpen(false);
    setIsMinimized(false);
    setIsFullscreen(false);
  };

  const minimizeTerminal = () => {
    setIsMinimized(true);
    setIsFullscreen(false);
  };

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
  };

  return (
    <TerminalContext.Provider
      value={{
        isOpen,
        setIsOpen,

        isMinimized,
        setIsMinimized,

        isFullscreen,
        setIsFullscreen,

        openTerminal,
        closeTerminal,
        minimizeTerminal,
        toggleFullscreen,
      }}
    >
      {children}
    </TerminalContext.Provider>
  );
}

export function useTerminal() {
  const context = useContext(TerminalContext);

  if (!context) {
    throw new Error(
      "useTerminal must be used within TerminalProvider"
    );
  }

  return context;
}
