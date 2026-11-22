
export default function FinderSelectionFooter({
  selectedName,
  setSelectedName,
  selectedItem,
  onCancel,
  onSelect,
}) {
  return (
    <div className="finder-selection-footer">
      <div className="selection-input-group">
        <label htmlFor="selected-item-name">File name:</label>

        <input
          id="selected-item-name"
          type="text"
          value={selectedName}
          placeholder="Select a file or folder"
          onChange={(event) => setSelectedName(event.target.value)}
        />
      </div>

      <div className="selection-actions">
        <button
          className="selection-cancel-button"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button
          className="selection-upload-button"
          disabled={!selectedItem || !selectedName.trim()}
          onClick={() => {
            if (!selectedItem || !selectedName.trim()) return;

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
  );
}
