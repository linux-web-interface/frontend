
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  House,
} from "lucide-react";

export default function FinderToolbar({
  directory,
  historyIndex,
  navigationHistory,
  goBack,
  goForward,
  refreshDirectory,
  navigateTo,
  searchQuery,
  setSearchQuery,
}) {
  const breadcrumbs = directory.current_dir
    .split("/")
    .filter(Boolean)
    .map((name, index, paths) => ({
      name,
      path: "/" + paths.slice(0, index + 1).join("/"),
    }));

  return (
    <div className="finder-top">
    

      <div className="finder-path">
        <div className="breadcrumb">
          <div className="breadcrumb-item">
            <button
              onClick={() => navigateTo("/")}
              className={
                directory.current_dir === "/" ? "breadcrumb-active" : ""
              }
              title="Home"
            >
              <House size={15} />
            </button>
          </div>

          {breadcrumbs.map((item, index) => (
            <div className="breadcrumb-item" key={item.path}>
              <span>/</span>
              <button
                onClick={() => navigateTo(item.path)}
                className={
                  index === breadcrumbs.length - 1
                    ? "breadcrumb-active"
                    : ""
                }
              >
                {item.name}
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
          onChange={(event) => setSearchQuery(event.target.value)}
        />

        {searchQuery && (
          <button onClick={() => setSearchQuery("")}>×</button>
        )}
      </div>
    </div>
  );
}
