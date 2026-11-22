import { useEffect, useRef, useState } from "react";
import Draggable from "react-draggable";

import api from "../js/api";
import { useDirectory } from "../contexts/DirectoryContext";
import { useFinder } from "../contexts/FinderContext";
import { useEditor } from "../contexts/EditorContext";

import FinderToolbar from "./finder/FinderToolbar";
import FinderFileList from "./finder/FinderFileList";
import FinderContextMenu from "./finder/FinderContextMenu";
import FinderSelectionFooter from "./finder/FinderSelectionFooter";
import CreateFolderModal from "./finder/CreateFolderModal";

import "./Finder.css";
import { ChevronLeft, ChevronRight, RotateCw } from "lucide-react";

function Finder() {
  const { openEditor } = useEditor();

  const nodeRef = useRef(null);

  const {
    closeFinder,
    minimizeFinder,
    isFinderMinimized,
    isSelectionMode,
    onSelect,
  } = useFinder();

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
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [contextMenu, setContextMenu] = useState(null);

  const [renamingFile, setRenamingFile] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameLoading, setRenameLoading] = useState(false);

  const isSearching = searchQuery.trim().length > 0;

  const displayItems = isSearching ? searchResults : sortedItems;
  const displayLoading = isSearching ? searchLoading : loading;
  const displayError = isSearching ? searchError : error;

  const selectedItem = displayItems.find((item) => item.path === selectedFile);

  // SEARCH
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

  // CONTEXT MENU EVENTS
  useEffect(() => {
    const closeMenu = () => setContextMenu(null);

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeMenu();
        setRenamingFile(null);
      }
    };

    window.addEventListener("click", closeMenu);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("click", closeMenu);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSelectItem = (file) => {
    setSelectedFile(file.path);
    setSelectedName(file.name);
  };

  const handleOpenItem = (file) => {
    if (file.type === "dir") {
      navigateTo(file.path);
      return;
    }

    if (isSelectionMode) {
      onSelect?.(file);
      return;
    }

    openEditor(file);
  };

  // const handleOpenItem = (file) => {
  //   if (file.type === "dir") {
  //     navigateTo(file.path);
  //     setSelectedFile(null);
  //     setSelectedName("");
  //     return;
  //   }

  //   if (isSelectionMode) {
  //     handleSelectItem(file);
  //     return;
  //   }

  //   const encodedPath = file.path
  //     .split("/")
  //     .filter(Boolean)
  //     .map(encodeURIComponent)
  //     .join("/");

  //   const link = document.createElement("a");

  //   link.href = `http://laptop07.local/api/browse/${encodedPath}`;
  //   link.download = file.name;

  //   document.body.appendChild(link);
  //   link.click();
  //   link.remove();
  // };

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

  const closeContextMenu = () => setContextMenu(null);

  // COPY PATH
  const handleCopyPath = async (file) => {
    try {
      await navigator.clipboard.writeText(file.path);
    } catch (error) {
      console.error("Gagal menyalin path:", error);
    }

    closeContextMenu();
  };

  // RENAME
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

  // OPEN WITH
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

  // EDIT WITH
  const handleEditWith = (file) => {
    closeContextMenu();

    if (file.type === "dir") return;

    openEditor(file);
  };

  return (
    <div className="finder-container">
      <Draggable nodeRef={nodeRef} handle=".finder-header">
        <div
         nodeRef={nodeRef} 
          className={`finder-window ${
            isFinderMinimized ? "minimized" : ""
          } ${isFullScreen ? "fullscreen" : ""}`}
          onDragStart={(event) => event.preventDefault()}
        >
          {/* HEADER */}
          <div
            className="finder-header"
            onDoubleClick={() => setIsFullScreen((prev) => !prev)}
          >
            <div className="finder-navigation">
              <button onClick={goBack} disabled={historyIndex <= 0}>
                <ChevronLeft size={14} />
              </button>

              <button
                onClick={goForward}
                disabled={historyIndex >= navigationHistory.length - 1}
              >
                <ChevronRight size={14} />
              </button>

              <button onClick={refreshDirectory}>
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
                onClick={() => setIsFullScreen((prev) => !prev)}
              >
                {isFullScreen ? "−" : "+"}
              </button>
            </div>

            <span className="finder-title">
              {isSelectionMode ? "Pilih File atau Folder" : "File Manager"}
            </span>
          </div>

          {!isFinderMinimized && (
            <div className="finder-body">
              <FinderToolbar
                directory={directory}
                historyIndex={historyIndex}
                navigationHistory={navigationHistory}
                goBack={goBack}
                goForward={goForward}
                refreshDirectory={refreshDirectory}
                navigateTo={navigateTo}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
              />

              <FinderFileList
                items={displayItems}
                loading={displayLoading}
                error={displayError}
                isSearching={isSearching}
                selectedFile={selectedFile}
                renamingFile={renamingFile}
                renameValue={renameValue}
                setRenameValue={setRenameValue}
                renameLoading={renameLoading}
                onSelect={handleSelectItem}
                onOpen={handleOpenItem}
                onContextMenu={handleContextMenu}
                onRename={handleRename}
                onCancelRename={() => setRenamingFile(null)}
              />

              {isSelectionMode && (
                <FinderSelectionFooter
                  selectedName={selectedName}
                  setSelectedName={setSelectedName}
                  selectedItem={selectedItem}
                  onCancel={closeFinder}
                  onSelect={onSelect}
                />
              )}
            </div>
          )}
        </div>
      </Draggable>

      <FinderContextMenu
        contextMenu={contextMenu}
        onCopyPath={handleCopyPath}
        onRename={handleStartRename}
        onOpenWith={handleOpenWith}
        onEditWith={handleEditWith}
      />

      <CreateFolderModal
        isOpen={isCreatingFolder}
        folderName={newFolderName}
        setFolderName={setNewFolderName}
        onClose={() => {
          setIsCreatingFolder(false);
          setNewFolderName("");
        }}
        onCreate={() => {
          // Hubungkan ke endpoint create-folder setelah tersedia.
        }}
      />
    </div>
  );
}

export default Finder;
