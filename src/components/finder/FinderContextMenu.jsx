
import {
  Copy,
  Pencil,
  FolderOpen,
  Code,
} from "lucide-react";

export default function FinderContextMenu({
  contextMenu,
  onCopyPath,
  onRename,
  onOpenWith,
  onEditWith,
}) {
  if (!contextMenu) return null;

  const file = contextMenu.file;

  return (
    <div
      className="finder-context-menu"
      style={{
        top: contextMenu.y,
        left: contextMenu.x,
      }}
      onClick={(event) => event.stopPropagation()}
      onContextMenu={(event) => event.preventDefault()}
    >
      <button onClick={() => onCopyPath(file)}>
        <Copy size={15} />
        <span>Copy Path</span>
      </button>

      <div className="context-divider" />

      <button onClick={() => onRename(file)}>
        <Pencil size={15} />
        <span>Rename</span>
      </button>

      {file.type !== "dir" && (
        <>
          <button onClick={() => onOpenWith(file)}>
            <FolderOpen size={15} />
            <span>Open With</span>
          </button>

          <button onClick={() => onEditWith(file)}>
            <Code size={15} />
            <span>Edit With</span>
          </button>
        </>
      )}
    </div>
  );
}
