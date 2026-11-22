
import { Check, X } from "lucide-react";
import { convertSize } from "../../js/convertSize";
import FinderSkeleton from "../FinderSkeleton";

export default function FinderFileList({
  items,
  loading,
  error,
  isSearching,
  selectedFile,
  renamingFile,
  renameValue,
  setRenameValue,
  renameLoading,
  onSelect,
  onOpen,
  onContextMenu,
  onRename,
  onCancelRename,
}) {
  return (
    <div className="file-list">
      <table className="file-table">
        <thead style={{ position: "sticky", top: -1, zIndex: 10 }}>
          <tr>
            <th>Name</th>
            <th>Date Modified</th>
            <th>Size</th>
            <th>Type</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <FinderSkeleton rows={8} />
          ) : (
            <>
              {items.map((file) => (
                <tr
                  key={file.path}
                  onClick={() => onSelect(file)}
                  onDoubleClick={() => onOpen(file)}
                  onContextMenu={(event) => onContextMenu(event, file)}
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
                            if (event.key === "Enter") onRename(file);
                            if (event.key === "Escape") onCancelRename();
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
                              onRename(file);
                            }}
                            title="Save"
                          >
                            <Check size={14} />
                          </button>

                          <button
                            onClick={(event) => {
                              event.stopPropagation();
                              onCancelRename();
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

              {items.length === 0 && (
                <tr>
                  <td colSpan="4">
                    {error ||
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
  );
}
