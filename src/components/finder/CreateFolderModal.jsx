
import { X } from "lucide-react";

export default function CreateFolderModal({
  isOpen,
  folderName,
  setFolderName,
  onClose,
  onCreate,
  loading = false,
}) {
  if (!isOpen) return null;

  return (
    <div className="create-folder-overlay">
      <div
        className="create-folder-box"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="create-folder-header">
          <h3>New Folder</h3>

          <button onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <input
          type="text"
          placeholder="Enter folder name"
          value={folderName}
          autoFocus
          onChange={(event) => setFolderName(event.target.value)}
        />

        <div className="create-folder-actions">
          <button onClick={onClose}>Cancel</button>

          <button
            disabled={!folderName.trim() || loading}
            onClick={onCreate}
          >
            {loading ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}
