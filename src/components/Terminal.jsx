
import { useEffect, useRef, useState } from "react";

import { Terminal as XTerm } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { WebLinksAddon } from "@xterm/addon-web-links";

import "@xterm/xterm/css/xterm.css";
import "./Terminal.css";

import {
  Terminal as TerminalIcon,
  Minus,
  Square,
  X,
} from "lucide-react";

import Draggable from "react-draggable";

function Terminal({
  onClose,
  onMinimize,
  isMinimized,
  isFullscreen,
  onToggleFullscreen,
  socketUrl = "ws://laptop07.local:5000/api/terminal/ws",
}) {
  const nodeRef = useRef(null);
  const terminalRef = useRef(null);
  const xtermRef = useRef(null);
  const socketRef = useRef(null);
  const fitAddonRef = useRef(null);

  const [connectionStatus, setConnectionStatus] = useState("disconnected");

  // Inisialisasi XTerm dan WebSocket
  useEffect(() => {
    const terminal = new XTerm({
      cursorBlink: true,
      cursorStyle: "block",
      fontSize: 13,
      fontFamily: '"Cascadia Code", "Fira Code", Consolas, monospace',
      allowProposedApi: true,
      convertEol: true,
      theme: {
        background: "#111318",
        foreground: "#e4e4e7",
        cursor: "#ffffff",
        cursorAccent: "#111318",
        selectionBackground: "#3f3f46",
        black: "#18181b",
        red: "#f87171",
        green: "#86efac",
        yellow: "#facc15",
        blue: "#93c5fd",
        magenta: "#c084fc",
        cyan: "#67e8f9",
        white: "#e4e4e7",
        brightBlack: "#71717a",
        brightRed: "#fca5a5",
        brightGreen: "#bbf7d0",
        brightYellow: "#fde68a",
        brightBlue: "#bfdbfe",
        brightMagenta: "#d8b4fe",
        brightCyan: "#a5f3fc",
        brightWhite: "#ffffff",
      },
    });

    const fitAddon = new FitAddon();
    const webLinksAddon = new WebLinksAddon();

    terminal.loadAddon(fitAddon);
    terminal.loadAddon(webLinksAddon);

    terminal.open(terminalRef.current);

    xtermRef.current = terminal;
    fitAddonRef.current = fitAddon;

    // Menyesuaikan ukuran terminal dengan container
    const resizeTerminal = () => {
      try {
        if (!terminalRef.current || !terminalRef.current.clientWidth) return;

        fitAddon.fit();

        const socket = socketRef.current;

        if (socket?.readyState === WebSocket.OPEN) {
          socket.send(
            JSON.stringify({
              type: "resize",
              cols: terminal.cols,
              rows: terminal.rows,
            }),
          );
        }
      } catch (error) {
        console.error("Terminal resize error:", error);
      }
    };

    const observer = new ResizeObserver(resizeTerminal);
    observer.observe(terminalRef.current);

    requestAnimationFrame(resizeTerminal);

    // Input keyboard
    const inputDisposable = terminal.onData((data) => {
      const socket = socketRef.current;

      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            type: "input",
            data,
          }),
        );
      }
    });

    // WebSocket
    if (socketUrl) {
      setConnectionStatus("connecting");

      const socket = new WebSocket(socketUrl);
      socketRef.current = socket;

      socket.onopen = () => {
        setConnectionStatus("connected");

        resizeTerminal();
        terminal.focus();
      };

      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          if (message.type === "output") {
            terminal.write(message.data);
          }

          if (message.type === "error") {
            terminal.write(`\r\n\x1b[31m${message.data}\x1b[0m\r\n`);
          }
        } catch {
          terminal.write(event.data);
        }
      };

      socket.onerror = (event) => {
        console.error("[WS] Connection error:", event);
        setConnectionStatus("error");
      };

      socket.onclose = (event) => {
        console.log("[WS] Connection closed:", {
          code: event.code,
          reason: event.reason,
          wasClean: event.wasClean,
        });

        setConnectionStatus("disconnected");
      };
    } else {
      terminal.writeln("\x1b[36mLWI Terminal Emulator\x1b[0m");
      terminal.writeln(
        "\x1b[90mFrontend siap. Menunggu koneksi backend...\x1b[0m",
      );
    }

    return () => {
      observer.disconnect();
      inputDisposable.dispose();

      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }

      terminal.dispose();

      xtermRef.current = null;
      fitAddonRef.current = null;
    };
  }, [socketUrl]);

  // Fit ulang saat minimize / fullscreen / restore berubah
  useEffect(() => {
    if (isMinimized) return;

    const frame = requestAnimationFrame(() => {
      try {
        fitAddonRef.current?.fit();

        const terminal = xtermRef.current;
        const socket = socketRef.current;

        if (
          terminal &&
          socket?.readyState === WebSocket.OPEN
        ) {
          socket.send(
            JSON.stringify({
              type: "resize",
              cols: terminal.cols,
              rows: terminal.rows,
            }),
          );
        }
      } catch (error) {
        console.error("Terminal fit error:", error);
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [isMinimized, isFullscreen]);

  return (
    <Draggable
      nodeRef={nodeRef}
      handle=".terminal-header"
      cancel=".terminal-controls, .terminal-controls *"
      disabled={isFullscreen || isMinimized}
    >
      <div
        ref={nodeRef}
        className={`terminal-window ${
          isMinimized ? "minimized" : ""
        } ${isFullscreen ? "fullscreen" : ""}`}
      >
        {/* HEADER */}
        <div className="terminal-header">
          <div className="terminal-title">
            <TerminalIcon size={16} />

            <span>Terminal</span>

            <span className={`terminal-status ${connectionStatus}`}>
              <span className="terminal-status-dot" />

              {connectionStatus === "connected"
                ? "Connected"
                : connectionStatus === "connecting"
                  ? "Connecting"
                  : connectionStatus === "error"
                    ? "Connection error"
                    : "Disconnected"}
            </span>
          </div>

          <div className="terminal-controls">
            <button onClick={onMinimize} title="Minimize">
              <Minus size={15} />
            </button>

            <button
              onClick={onToggleFullscreen}
              title={isFullscreen ? "Restore" : "Maximize"}
            >
              <Square size={12} />
            </button>

            <button onClick={onClose} title="Close">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* TERMINAL BODY */}
        <div className="terminal-content">
          <div className="terminal-screen" ref={terminalRef} />
        </div>
      </div>
    </Draggable>
  );
}

export default Terminal;
