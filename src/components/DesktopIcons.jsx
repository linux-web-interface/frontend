import { useCallback, useEffect, useRef, useState } from "react";
import "./DesktopIcons.css";

import { useFinder } from "../contexts/FinderContext";
import { useDirectory } from "../contexts/DirectoryContext";
import { useEditor } from "../contexts/EditorContext";
import api from "../js/api";
import { Paperclip, RotateCw, Trash } from "lucide-react";
import logoPeak from "../assets/logo.svg";
import DesktopScrollbar from "./DesktopScrollbar";

function DesktopIcons() {
  const { openEditor } = useEditor();
  const { navigateTo } = useDirectory();
  const { openFinder, closeFinder } = useFinder();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [contextMenu, setContextMenu] = useState(null);

  const draggedItem = useRef(null);
  const desktopRef = useRef(null);

  // ==============================
  // GET DESKTOP ITEMS
  // ==============================

  const fetchDesktop = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/desktop");

      setItems(response.data.items || []);
    } catch (err) {
      setError(
        err.response?.data?.error || err.message || "Gagal memuat desktop",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDesktop();
  }, [fetchDesktop]);

  // ==============================
  // GRID METRICS
  // ==============================

  const getGridMetrics = () => {
    const grid = desktopRef.current;
    if (!grid) return null;

    const rect = grid.getBoundingClientRect();
    const style = getComputedStyle(grid);

    const columns = 30;

    const cellWidth = parseFloat(style.gridAutoColumns) || 80;
    const cellHeight = parseFloat(style.gridAutoRows) || 80;

    const gapX = parseFloat(style.columnGap) || 0;
    const gapY = parseFloat(style.rowGap) || 0;

    const paddingLeft = parseFloat(style.paddingLeft) || 0;
    const paddingTop = parseFloat(style.paddingTop) || 0;
    const paddingBottom = parseFloat(style.paddingBottom) || 0;

    const contentHeight = grid.clientHeight - paddingTop - paddingBottom;

    const rows = Math.floor((contentHeight + gapY) / (cellHeight + gapY));

    const startX = rect.left + paddingLeft - grid.scrollLeft;
    const startY = rect.top + paddingTop;

    return {
      columns,
      rows,
      cellWidth,
      cellHeight,
      gapX,
      gapY,
      startX,
      startY,
    };
  };
  // ==============================
  // FIND AVAILABLE POSITION
  // ==============================

  const getNextPosition = () => {
    const metrics = getGridMetrics();

    if (!metrics || metrics.rows <= 0 || metrics.columns <= 0) {
      return null;
    }

    const occupied = new Set(
      items.map((item) => `${item.pos.x}-${item.pos.y}`),
    );

    for (let row = 0; row < metrics.rows; row++) {
      for (let column = 0; column < metrics.columns; column++) {
        if (!occupied.has(`${row}-${column}`)) {
          return {
            x: row,
            y: column,
          };
        }
      }
    }

    return null;
  };

  const findNearestPosition = (targetRow, targetColumn, itemId) => {
    const metrics = getGridMetrics();

    if (!metrics || metrics.rows <= 0 || metrics.columns <= 0) {
      return null;
    }

    const occupied = new Set(
      items
        .filter((item) => item.id !== itemId)
        .map((item) => `${item.pos.x}-${item.pos.y}`),
    );

    const available = [];

    for (let row = 0; row < metrics.rows; row++) {
      for (let column = 0; column < metrics.columns; column++) {
        if (!occupied.has(`${row}-${column}`)) {
          available.push({
            x: row,
            y: column,
            distance:
              Math.abs(row - targetRow) + Math.abs(column - targetColumn),
          });
        }
      }
    }

    available.sort((a, b) => a.distance - b.distance || a.x - b.x || a.y - b.y);

    if (!available.length) return null;

    return {
      x: available[0].x,
      y: available[0].y,
    };
  };

  // ==============================
  // OPEN DESKTOP ITEM
  // ==============================

  const handleOpenDesktopItem = async (item) => {
    try {
      if (item.type === "dir") {
        openFinder();
        await navigateTo(item.path);
        return;
      }

      openEditor(item);
    } catch (err) {
      console.error("Gagal membuka item:", err);
    }
  };

  // ==============================
  // DRAG AND DROP
  // ==============================

  const handleDragStart = (event, item) => {
    draggedItem.current = item;

    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", item.id);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const handleDrop = async (event) => {
    event.preventDefault();

    const item = draggedItem.current;
    if (!item) return;

    const metrics = getGridMetrics();

    if (!metrics || metrics.columns <= 0 || metrics.rows <= 0) {
      draggedItem.current = null;
      return;
    }

    const { columns, rows, cellWidth, cellHeight, gapX, gapY, startX, startY } =
      metrics;

    const targetColumn = Math.max(
      0,
      Math.min(
        columns - 1,
        Math.floor((event.clientX - startX) / (cellWidth + gapX)),
      ),
    );

    const targetRow = Math.max(
      0,
      Math.min(
        rows - 1,
        Math.floor((event.clientY - startY) / (cellHeight + gapY)),
      ),
    );

    const newPosition = findNearestPosition(targetRow, targetColumn, item.id);

    if (!newPosition) {
      draggedItem.current = null;
      return;
    }

    if (item.pos.x === newPosition.x && item.pos.y === newPosition.y) {
      draggedItem.current = null;
      return;
    }

    // Simpan posisi sebelumnya untuk rollback
    const previousPosition = { ...item.pos };

    // 1. Perbarui UI terlebih dahulu
    setItems((previous) =>
      previous.map((current) =>
        current.id === item.id ? { ...current, pos: newPosition } : current,
      ),
    );

    draggedItem.current = null;

    // 2. Kirim perubahan ke backend
    try {
      await api.put(`/desktop/${encodeURIComponent(item.id)}`, {
        pos: newPosition,
      });
    } catch (err) {
      // 3. Kembalikan posisi jika API gagal
      setItems((previous) =>
        previous.map((current) =>
          current.id === item.id
            ? { ...current, pos: previousPosition }
            : current,
        ),
      );

      alert(
        err.response?.data?.error ||
          err.message ||
          "Gagal mengubah posisi shortcut",
      );
    }
  };

  const handleDragEnd = () => {
    draggedItem.current = null;
  };

  // ==============================
  // CONTEXT MENU
  // ==============================

  const openContextMenu = (event, item = null) => {
    event.preventDefault();

    setContextMenu({
      x: Math.max(5, Math.min(event.clientX, window.innerWidth - 200)),
      y: Math.max(5, Math.min(event.clientY, window.innerHeight - 150)),
      item,
    });
  };

  const closeContextMenu = () => {
    setContextMenu(null);
  };

  useEffect(() => {
    const handleClick = () => closeContextMenu();

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeContextMenu();
      }
    };

    window.addEventListener("click", handleClick);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("click", handleClick);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function generateUUID() {
    if (crypto.randomUUID) {
        return crypto.randomUUID();
    }

    const bytes = crypto.getRandomValues(new Uint8Array(16));

    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    return [...bytes]
        .map((byte, index) => {
            const hex = byte.toString(16).padStart(2, "0");

            return [4, 6, 8, 10].includes(index)
                ? `-${hex}`
                : hex;
        })
        .join("");
}

  // ==============================
  // ADD DESKTOP SHORTCUT
  // ==============================

  const handleSelectShortcut = async (selectedItem) => {
    const position = getNextPosition();

    if (!position) {
      alert("Tidak ada slot kosong di desktop.");
      return;
    }

    const payload = {
      id: generateUUID(),
      name: selectedItem.name,
      type: selectedItem.type,
      path: selectedItem.path,
      pos: position,
    };

    try {
      const response = await api.post("/desktop", payload);

      setItems((previous) => [...previous, response.data.item]);

      closeFinder();
    } catch (err) {
      alert(
        err.response?.data?.error ||
          err.message ||
          "Gagal menambahkan shortcut",
      );
    }
  };

  const handleAddShortcut = () => {
    closeContextMenu();

    openFinder({
      selectionMode: true,
      onSelect: handleSelectShortcut,
    });
  };

  // ==============================
  // DELETE DESKTOP ITEM
  // ==============================

  const deleteDesktopItem = async (item) => {
    closeContextMenu();

    try {
      await api.delete(`/desktop/${encodeURIComponent(item.id)}`);

      setItems((previous) =>
        previous.filter((current) => current.id !== item.id),
      );
    } catch (err) {
      alert(
        err.response?.data?.error || err.message || "Gagal menghapus shortcut",
      );
    }
  };

  const ICON_SIZE = 16

  // ==============================
  // RENDER
  // ==============================

  return (
    <div
      className="container"
      onContextMenu={(event) => openContextMenu(event)}
    >
            <DesktopScrollbar containerRef={desktopRef} />
      <div
        className="desktop-icons"
        ref={desktopRef}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {loading && <div className="desktop-message">Memuat desktop...</div>}

        {!loading && error && (
          <div className="desktop-message error">
            {error}
            <button onClick={fetchDesktop}>Refresh</button>
          </div>
        )}

        {!loading &&
          !error &&
          items.map((item) => (
            <div
              className="desktop-icon"
              key={item.id}
              draggable
              style={{
                gridRow: item.pos.x + 1,
                gridColumn: item.pos.y + 1,
              }}
              onDragStart={(event) => handleDragStart(event, item)}
              onDragEnd={handleDragEnd}
              onDoubleClick={() => handleOpenDesktopItem(item)}
              onContextMenu={(event) => {
                event.stopPropagation();
                openContextMenu(event, item);
              }}
              title={item.path}
            >
              <span className="icon-image">
                {item.type === "dir" ? "📁" : "📄"}
              </span>

              <span className="icon-name">{item.name}</span>
            </div>
          ))}
      </div>



      {/* CONTEXT MENU */}

      {contextMenu && (
        <div
          className="desktop-context-menu"
          style={{
            left: contextMenu.x,
            top: contextMenu.y,
          }}
          onClick={(event) => event.stopPropagation()}
          onContextMenu={(event) => event.preventDefault()}
        >
          {contextMenu.item ? (
            <>
              <div className="context-menu-title">{contextMenu.item.name}</div>

              <button onClick={() => deleteDesktopItem(contextMenu.item)}>
                <Trash size={ICON_SIZE} /> Hapus dari desktop
              </button>
            </>
          ) : (
            <>
              <button onClick={handleAddShortcut}>
                <Paperclip size={ICON_SIZE} /> Shortcut
              </button>

              <button
                onClick={() => {
                  closeContextMenu();
                  fetchDesktop();
                }}
              >
                <RotateCw size={ICON_SIZE} /> Refresh
              </button>
            </>
          )}
        </div>
      )}

      <div className="logo-wrapper">
        <div
          className="logo"
          style={{
            mask: `url(${logoPeak}) center / contain no-repeat`,
            WebkitMask: `url(${logoPeak}) center / contain no-repeat`,
          }}
        />
      </div>
    </div>
  );
}

export default DesktopIcons;
