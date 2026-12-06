
import DateTimeMenu from "./DateTimeMenu";
import "./MenuBar.css";

function MenuBar() {
  return (
    <div className="menu-bar">
      <div className="menu-left">
        <span className="app-name">Desktop</span>
      </div>

      <div className="menu-right">
        <DateTimeMenu />
      </div>
    </div>
  );
}

export default MenuBar;
