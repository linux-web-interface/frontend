import { useDirectory } from "../contexts/DirectoryContext";
import { convertSize } from "../js/convertSize";
import { useRef, useState, useEffect } from "react";
import { useFinder } from "../contexts/FinderContext";

import {
  ChevronLeft,
  ChevronRight,
  House,
  RotateCw,
  Copy,
  Pencil,
  FolderOpen,
  Code,
  X,
  Check,
} from "lucide-react";

import api from "../js/api";
import Draggable from "react-draggable";
import FinderSkeleton from "./FinderSkeleton";
import "./Finder.css";
import { useEditor } from "../contexts/EditorContext";

function Finder() {
  const { openEditor } = useEditor();
  const {
    closeFinder,
    minimizeFinder,
    isFinderMinimized,
    isSelectionMode,
    onSelect,
  } = useFinder();

  const nodeRef = useRef(null);

  const {
    directory,
    sortedItems,
    refreshDirectory,
    loading,
    error,
    navigationHistory,
    historyIndex,
    navigateTo,
    goBack,
    goForward,
  } = useDirectory();

  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedName, setSelectedName] = useState("");

  const [isFullScreen, setIsFullScreen] = useState(false);

  const [isNewMenuOpen, setIsNewMenuOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);

  const [size, setSize] = useState({
    h: 400,
    w: 650,
  });

  const [pos, setPos] = useState({
    x: window.innerWidth / 2 - size.w / 2,
    y: window.innerHeight / 2 - size.h / 2,
  });

  // GLOBAL SEARCH
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  // CONTEXT MENU
  const [contextMenu, setContextMenu] = useState(null);

  // RENAME
  const [renamingFile, setRenamingFile] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameLoading, setRenameLoading] = useState(false);

  // ==============================
  // GLOBAL SEARCH
  // ==============================

  useEffect(() => {
    const query = searchQuery.trim();

    if (!query) {
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError("");
      return;
    }

    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      try {
        setSearchLoading(true);
        setSearchError("");

        const response = await api.get("/search", {
          params: {
            q: query,
            limit: 500,
            offset: 0,
          },
          signal: controller.signal,
        });

        setSearchResults(response.data.items);
      } catch (error) {
        if (error.code === "ERR_CANCELED") return;

        setSearchError(
          error.response?.data?.error ||
            error.message ||
            "Gagal melakukan pencarian",
        );

        setSearchResults([]);
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    }, 400);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [searchQuery]);

  const isSearching = searchQuery.trim().length > 0;

  const displayItems = isSearching ? searchResults : sortedItems;

  const displayLoading = isSearching ? searchLoading : loading;

  const displayError = isSearching ? searchError : error;

  const selectedItem = displayItems.find((item) => item.path === selectedFile);

  // ==============================
  // SELECT ITEM
  // ==============================

  const handleSelectItem = (item) => {
    setSelectedFile(item.path);
    setSelectedName(item.name);
  };

  // ==============================
  // OPEN ITEM
  // ==============================

  const handleOpenItem = (item) => {
    if (item.type === "dir") {
      navigateTo(item.path);
      setSelectedFile(null);
      setSelectedName("");
      return;
    }

    if (isSelectionMode) {
      handleSelectItem(item);
      return;
    }

    const encodedPath = item.path
      .split("/")
      .filter(Boolean)
      .map(encodeURIComponent)
      .join("/");

    const downloadUrl = `http://laptop07.local/api/browse/${encodedPath}`;

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = item.name;

    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // ==============================
  // CONTEXT MENU
  // ==============================

  const handleContextMenu = (event, file) => {
    event.preventDefault();
    event.stopPropagation();

    handleSelectItem(file);

    const menuWidth = 190;
    const menuHeight = 190;

    const x = Math.min(event.clientX, window.innerWidth - menuWidth - 10);

    const y = Math.min(event.clientY, window.innerHeight - menuHeight - 10);

    setContextMenu({
      x: Math.max(10, x),
      y: Math.max(10, y),
      file,
    });
  };

  const closeContextMenu = () => {
    setContextMenu(null);
  };

  useEffect(() => {
    const handleOutsideClick = () => {
      closeContextMenu();
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeContextMenu();
        setRenamingFile(null);
      }
    };

    window.addEventListener("click", handleOutsideClick);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("click", handleOutsideClick);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // ==============================
  // COPY PATH
  // ==============================

  const handleCopyPath = async (file) => {
    try {
      await navigator.clipboard.writeText(file.path);
    } catch (error) {
      console.error("Gagal menyalin path:", error);
    }

    closeContextMenu();
  };

  // ==============================
  // RENAME
  // ==============================

  const handleStartRename = (file) => {
    setRenamingFile(file.path);
    setRenameValue(file.name);
    closeContextMenu();
  };

  const handleRename = async (file) => {
    const newName = renameValue.trim();

    if (!newName || newName === file.name) {
      setRenamingFile(null);
      return;
    }

    if (newName.includes("/") || newName === "." || newName === "..") {
      alert("Nama file tidak valid.");
      return;
    }

    try {
      setRenameLoading(true);

      await api.put("/browse/rename", {
        path: file.path,
        new_name: newName,
      });

      setRenamingFile(null);
      setRenameValue("");

      await refreshDirectory();
    } catch (error) {
      alert(error.response?.data?.error || "Gagal mengganti nama file.");
    } finally {
      setRenameLoading(false);
    }
  };

  // ==============================
  // OPEN WITH
  // ==============================

  const handleOpenWith = async (file) => {
    closeContextMenu();

    if (file.type === "dir") return;

    try {
      await api.post("/browse/open-with", {
        path: file.path,
      });
    } catch (error) {
      alert(error.response?.data?.error || "Gagal membuka file.");
    }
  };

  // ==============================
  // EDIT WITH
  // ==============================

  const handleEditWith = (file) => {
    closeContextMenu();

    if (file.type === "dir") return;

    openEditor(file);
  };
  const handleEditorSaved = async () => {
    if (isSearching) {
      try {
        const response = await api.get("/search", {
          params: {
            q: searchQuery.trim(),
            limit: 500,
            offset: 0,
          },
        });

        setSearchResults(response.data.items);
      } catch (error) {
        console.error("Gagal memperbarui hasil pencarian:", error);
      }
    } else {
      await refreshDirectory();
    }
  };

  // ==============================
  // RENDER
  // ==============================

  return (
    <div className="finder-container">
      <Draggable nodeRef={nodeRef} handle=".finder-header">
        <div
          ref={nodeRef}
          onDragStart={(e) => e.preventDefault()}
          className={`finder-window ${
            isFinderMinimized ? "minimized" : ""
          } ${isFullScreen ? "fullscreen" : ""}`}
          style={{
            left: pos.x,
            top: pos.y,
          }}
        >
          {/* HEADER */}

          <div
            className="finder-header"
            onDoubleClick={() => setIsFullScreen((prev) => !prev)}
          >
            <div className="finder-navigation">
              <button
                onClick={goBack}
                disabled={historyIndex <= 0}
                title="Back"
              >
                <ChevronLeft size={14} />
              </button>

              <button
                onClick={goForward}
                disabled={historyIndex >= navigationHistory.length - 1}
                title="Forward"
              >
                <ChevronRight size={14} />
              </button>

              <button onClick={refreshDirectory} title="Refresh">
                <RotateCw size={14} />
              </button>
            </div>

            <div className="window-controls">
              <button
                className="window-button close-button"
                onClick={closeFinder}
              >
                ×
              </button>

              <button
                className="window-button minimize-button"
                onClick={minimizeFinder}
              >
                −
              </button>

              <button
                className="window-button fullscreen-button"
                onClick={() => setIsFullScreen(!isFullScreen)}
              >
                {isFullScreen ? "−" : "+"}
              </button>
            </div>

            <span className="finder-title">
              {isSelectionMode ? "Pilih File atau Folder" : "File Manager"}
            </span>
          </div>

          {/* BODY */}

          <div className="finder-body">
            <div className="finder-content">
              {/* CREATE FOLDER */}

              {isCreatingFolder && (
                <div className="create-folder-box">
                  <h3>New Folder</h3>

                  <input
                    type="text"
                    placeholder="Enter folder name"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    autoFocus
                  />

                  <div className="create-folder-actions">
                    <button
                      onClick={() => {
                        setIsCreatingFolder(false);
                        setNewFolderName("");
                      }}
                    >
                      Cancel
                    </button>

                    <button onClick={() => {}}>Create</button>
                  </div>
                </div>
              )}

              {/* TOP BAR */}

              <div className="finder-top">
                <div className="finder-path">
                  <div className="breadcrumb">
                    <div className="breadcrumb-item">
                      <button
                        onClick={() => navigateTo("/")}
                        className={
                          directory.current_dir === "/"
                            ? "breadcrumb-active"
                            : ""
                        }
                        title="Home"
                      >
                        <House size={15} />
                      </button>
                    </div>

                    {directory.current_dir
                      .split("/")
                      .filter(Boolean)
                      .reduce((acc, name, index, paths) => {
                        const path = "/" + paths.slice(0, index + 1).join("/");

                        acc.push({
                          name,
                          path,
                        });

                        return acc;
                      }, [])
                      .map((location, index, paths) => (
                        <div className="breadcrumb-item" key={location.path}>
                          <span>/</span>

                          <button
                            onClick={() => navigateTo(location.path)}
                            className={
                              index === paths.length - 1
                                ? "breadcrumb-active"
                                : ""
                            }
                          >
                            {location.name}
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="finder-search">
                  <input
                    type="text"
                    placeholder="Cari file dan folder..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />

                  {searchQuery && (
                    <button onClick={() => setSearchQuery("")}>×</button>
                  )}
                </div>
              </div>

              {/* FILE LIST */}

              <div className="file-list">
                <table className="file-table">
                  <thead
                    style={{
                      position: "sticky",
                      top: -1,
                      zIndex: 10,
                    }}
                  >
                    <tr>
                      <th>Name</th>
                      <th>Date Modified</th>
                      <th>Size</th>
                      <th>Type</th>
                    </tr>
                  </thead>

                  <tbody>
                    {displayLoading ? (
                      <FinderSkeleton rows={8} />
                    ) : (
                      <>
                        {displayItems.map((file) => (
                          <tr
                            key={file.path}
                            onClick={() => handleSelectItem(file)}
                            onDoubleClick={() => handleOpenItem(file)}
                            onContextMenu={(event) =>
                              handleContextMenu(event, file)
                            }
                            className={
                              selectedFile === file.path ? "selected" : ""
                            }
                          >
                            <td>
                              <div title={file.name}>
                                {file.type === "dir" ? "📁" : "📄"}

                                {renamingFile === file.path ? (
                                  <input
                                    className="finder-rename-input"
                                    value={renameValue}
                                    autoFocus
                                    onClick={(event) => event.stopPropagation()}
                                    onChange={(event) =>
                                      setRenameValue(event.target.value)
                                    }
                                    onKeyDown={(event) => {
                                      if (event.key === "Enter") {
                                        handleRename(file);
                                      }

                                      if (event.key === "Escape") {
                                        setRenamingFile(null);
                                      }
                                    }}
                                  />
                                ) : (
                                  <> {file.name}</>
                                )}

                                {renamingFile === file.path && (
                                  <span className="rename-actions">
                                    <button
                                      disabled={renameLoading}
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        handleRename(file);
                                      }}
                                      title="Save"
                                    >
                                      <Check size={14} />
                                    </button>

                                    <button
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        setRenamingFile(null);
                                      }}
                                      title="Cancel"
                                    >
                                      <X size={14} />
                                    </button>
                                  </span>
                                )}
                              </div>

                              {isSearching && (
                                <small
                                  className="file-result-path"
                                  title={file.path}
                                >
                                  {file.path}
                                </small>
                              )}
                            </td>

                            <td>{file.modified_at}</td>

                            <td>
                              {file.type === "dir"
                                ? "-"
                                : convertSize(file.size_bytes)}
                            </td>

                            <td>
                              {file.type === "dir" ? "Directory" : "File"}
                            </td>
                          </tr>
                        ))}

                        {displayItems.length === 0 && (
                          <tr>
                            <td colSpan="4">
                              {displayError ||
                                (isSearching
                                  ? "No matching files or folders"
                                  : "This folder is empty")}
                            </td>
                          </tr>
                        )}
                      </>
                    )}
                  </tbody>
                </table>
              </div>

              {/* SELECTION FOOTER */}

              {isSelectionMode && (
                <div className="finder-selection-footer">
                  <div className="selection-input-group">
                    <label htmlFor="selected-item-name">File name:</label>

                    <input
                      id="selected-item-name"
                      type="text"
                      value={selectedName}
                      placeholder="Select a file or folder"
                      onChange={(e) => setSelectedName(e.target.value)}
                    />
                  </div>

                  <div className="selection-actions">
                    <button
                      className="selection-cancel-button"
                      onClick={closeFinder}
                    >
                      Cancel
                    </button>

                    <button
                      className="selection-upload-button"
                      disabled={!selectedItem || !selectedName.trim()}
                      onClick={() => {
                        if (!selectedItem || !selectedName.trim()) {
                          return;
                        }

                        onSelect?.({
                          ...selectedItem,
                          name: selectedName.trim(),
                        });
                      }}
                    >
                      Upload
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Draggable>

      {/* CONTEXT MENU */}

      {contextMenu && (
        <div
          className="finder-context-menu"
          style={{
            top: contextMenu.y,
            left: contextMenu.x,
          }}
          onClick={(event) => event.stopPropagation()}
          onContextMenu={(event) => event.preventDefault()}
        >
          <button onClick={() => handleCopyPath(contextMenu.file)}>
            <Copy size={15} />
            <span>Copy Path</span>
          </button>

          <div className="context-divider" />

          <button onClick={() => handleStartRename(contextMenu.file)}>
            <Pencil size={15} />
            <span>Rename</span>
          </button>

          <button
            disabled={contextMenu.file.type === "dir"}
            onClick={() => handleOpenWith(contextMenu.file)}
          >
            <FolderOpen size={15} />
            <span>Open With</span>
          </button>
          <button
            disabled={contextMenu.file.type === "dir"}
            onClick={() => handleEditWith(contextMenu.file)}
          >
            <Code size={15} />
            <span>Edit With</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default Finder;
