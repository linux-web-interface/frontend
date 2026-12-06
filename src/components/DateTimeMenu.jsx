
import { useEffect, useState } from "react";
import {
  Settings,
  ChevronLeft,
  ChevronRight,
  Clock,
  CalendarDays,
  X,
} from "lucide-react";

import "./DateTimeMenu.css";

const DEFAULT_SETTINGS = {
  showDate: true,
  showSeconds: false,
  hourFormat: "24",
  dateFormat: "dd MMM yyyy",
};

const DATE_FORMATS = [
  { value: "dd/MM/yyyy", label: "03/12/2026 (DD/MM/YYYY)" },
  { value: "MM/dd/yyyy", label: "12/03/2026 (MM/DD/YYYY)" },
  { value: "yyyy-MM-dd", label: "2026-12-03 (YYYY-MM-DD)" },
  { value: "dd MMM yyyy", label: "3 Dec 2026" },
  { value: "dd MMMM yyyy", label: "3 December 2026" },
  { value: "dd MMM yy", label: "3 Dec 26" },
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getDateFormat(date, format) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const shortYear = String(year).slice(-2);

  const shortMonth = new Intl.DateTimeFormat("en-US", {
    month: "short",
  }).format(date);

  const longMonth = new Intl.DateTimeFormat("en-US", {
    month: "long",
  }).format(date);

  switch (format) {
    case "dd/MM/yyyy":
      return `${day}/${month}/${year}`;
    case "MM/dd/yyyy":
      return `${month}/${day}/${year}`;
    case "yyyy-MM-dd":
      return `${year}-${month}-${day}`;
    case "dd MMM yyyy":
      return `${Number(day)} ${shortMonth} ${year}`;
    case "dd MMMM yyyy":
      return `${Number(day)} ${longMonth} ${year}`;
    case "dd MMM yy":
      return `${Number(day)} ${shortMonth} ${shortYear}`;
    default:
      return `${day}/${month}/${year}`;
  }
}

function getTimeFormat(date, settings) {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: settings.showSeconds ? "2-digit" : undefined,
    hour12: settings.hourFormat === "12",
  });
}

function DateTimeMenu() {
  const [now, setNow] = useState(new Date());

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("lwi-datetime-settings");

      return saved
        ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
        : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [calendarDate, setCalendarDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "lwi-datetime-settings",
      JSON.stringify(settings),
    );
  }, [settings]);

  const updateSetting = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const changeMonth = (amount) => {
    setCalendarDate((prev) => {
      const next = new Date(prev);
      next.setDate(1);
      next.setMonth(next.getMonth() + amount);
      return next;
    });
  };

  const selectDate = (date) => {
    setSelectedDate(date);
  };

  const goToToday = () => {
    const today = new Date();
    setCalendarDate(today);
    setSelectedDate(today);
  };

  const formattedDate = getDateFormat(now, settings.dateFormat);
  const formattedTime = getTimeFormat(now, settings);

  const monthName = calendarDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth(),
    1,
  ).getDay();

  const daysInMonth = new Date(
    calendarDate.getFullYear(),
    calendarDate.getMonth() + 1,
    0,
  ).getDate();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const isToday = (day) => {
    if (!day) return false;

    return (
      day === now.getDate() &&
      calendarDate.getMonth() === now.getMonth() &&
      calendarDate.getFullYear() === now.getFullYear()
    );
  };

  const isSelected = (day) => {
    if (!day) return false;

    return (
      day === selectedDate.getDate() &&
      calendarDate.getMonth() === selectedDate.getMonth() &&
      calendarDate.getFullYear() === selectedDate.getFullYear()
    );
  };

  return (
    <div className="datetime-menu">
      {/* TRIGGER */}
      <button
        className="datetime-trigger"
        onClick={() => {
          setIsOpen((prev) => !prev);
          setIsEditing(false);
          setCalendarDate(new Date());
          setSelectedDate(new Date());
        }}
      >
        {settings.showDate && <span>{formattedDate}</span>}
        <span>{formattedTime}</span>
      </button>

      {/* CALENDAR POPOVER */}
      {isOpen && (
        <div
          className="datetime-popover"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          {/* HEADER */}
          <div className="datetime-popover-header">
            <div className="datetime-current-time">
              <Clock size={15} />
              <span>{formattedTime}</span>
            </div>

            <button
              className="datetime-close"
              onClick={() => {
                setIsOpen(false);
                setIsEditing(false);
              }}
            >
              <X size={16} />
            </button>
          </div>

          {!isEditing ? (
            <>
              {/* MONTH NAVIGATION */}
              <div className="calendar-navigation">
                <strong>{monthName}</strong>

                <div>
                  <button onClick={() => changeMonth(-1)}>
                    <ChevronLeft size={17} />
                  </button>

                  <button onClick={() => changeMonth(1)}>
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>

              {/* WEEKDAYS */}
              <div className="calendar-grid">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="calendar-weekday">
                    {day}
                  </div>
                ))}

                {/* DAYS */}
                {calendarDays.map((day, index) => (
                  <button
                    key={index}
                    disabled={!day}
                    className={[
                      "calendar-day",
                      isToday(day) ? "today" : "",
                      isSelected(day) ? "selected" : "",
                    ].join(" ")}
                    onClick={() =>
                      selectDate(
                        new Date(
                          calendarDate.getFullYear(),
                          calendarDate.getMonth(),
                          day,
                        ),
                      )
                    }
                  >
                    {day}
                  </button>
                ))}
              </div>

              {/* FOOTER */}
              <div className="calendar-footer">
                <div className="calendar-selected-date">
                  <CalendarDays size={15} />

                  <span>
                    {selectedDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className="calendar-actions">
                  <button
                    className="calendar-today-button"
                    onClick={goToToday}
                  >
                    Today
                  </button>

                  <button
                    className="calendar-settings-button"
                    onClick={() => setIsEditing(true)}
                    title="Date and time settings"
                  >
                    <Settings size={16} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* SETTINGS */
            <div className="datetime-settings">
              <div className="datetime-settings-title">
                <button onClick={() => setIsEditing(false)}>
                  <ChevronLeft size={17} />
                </button>

                <strong>Date & Time Settings</strong>
              </div>

              <label className="datetime-checkbox">
                <input
                  type="checkbox"
                  checked={settings.showDate}
                  onChange={(e) =>
                    updateSetting("showDate", e.target.checked)
                  }
                />
                Show date in menu bar
              </label>

              <label className="datetime-checkbox">
                <input
                  type="checkbox"
                  checked={settings.showSeconds}
                  onChange={(e) =>
                    updateSetting("showSeconds", e.target.checked)
                  }
                />
                Show seconds
              </label>

              <div className="datetime-field">
                <label>Time format</label>

                <select
                  value={settings.hourFormat}
                  onChange={(e) =>
                    updateSetting("hourFormat", e.target.value)
                  }
                >
                  <option value="24">24-hour (13:30)</option>
                  <option value="12">12-hour (01:30 PM)</option>
                </select>
              </div>

              <div className="datetime-field">
                <label>Date format</label>

                <select
                  value={settings.dateFormat}
                  onChange={(e) =>
                    updateSetting("dateFormat", e.target.value)
                  }
                >
                  {DATE_FORMATS.map((format) => (
                    <option key={format.value} value={format.value}>
                      {format.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="datetime-settings-actions">
                <button
                  className="datetime-reset-button"
                  onClick={() => setSettings(DEFAULT_SETTINGS)}
                >
                  Reset
                </button>

                <button
                  className="datetime-save-button"
                  onClick={() => setIsEditing(false)}
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default DateTimeMenu;
