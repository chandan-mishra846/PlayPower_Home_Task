import { Icon } from "./Icons.jsx";
import { formatMedium, formatMonth, monthCells, shiftMonth } from "../lib/format.js";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export function CalendarBoard({ booking }) {
  const { checkIn, checkOut, nights, monthCursor, setMonthCursor, selectDate, clearDates } = booking;
  const next = shiftMonth(monthCursor.year, monthCursor.month, 1);
  const heading = nights
    ? `${nights} night${nights === 1 ? "" : "s"} in Candolim`
    : checkIn
      ? "Select checkout date"
      : "Select check-in date";
  const rangeLabel = checkIn && checkOut ? `${formatMedium(checkIn)} - ${formatMedium(checkOut)}` : checkIn ? formatMedium(checkIn) : "Add your travel dates for exact pricing";

  return (
    <section className="calendar-block" id="calendar" aria-label="Availability">
      <h2>{heading}</h2>
      <p className="muted">{rangeLabel}</p>
      <div className="calendar-sheet">
        <button type="button" className="cal-nav prev" aria-label="Previous month" onClick={() => setMonthCursor(shiftMonth(monthCursor.year, monthCursor.month, -1))}>
          <Icon name="back" size={16} />
        </button>
        <button type="button" className="cal-nav next" aria-label="Next month" onClick={() => setMonthCursor(next)}>
          <Icon name="chevronRight" size={16} />
        </button>
        <div className="months">
          <Month title={formatMonth(monthCursor.year, monthCursor.month)} year={monthCursor.year} month={monthCursor.month} checkIn={checkIn} checkOut={checkOut} onSelect={selectDate} />
          <Month title={formatMonth(next.year, next.month)} year={next.year} month={next.month} checkIn={checkIn} checkOut={checkOut} onSelect={selectDate} />
        </div>
      </div>
      <div className="calendar-foot">
        <span className="key-hint" aria-hidden="true"><Icon name="keyboard" size={18} /></span>
        <button type="button" className="linkish" onClick={clearDates} disabled={!checkIn && !checkOut}>Clear dates</button>
      </div>
    </section>
  );
}

function Month({ title, year, month, checkIn, checkOut, onSelect }) {
  return (
    <div>
      <h3 className="month-name">{title}</h3>
      <div className="weekdays" aria-hidden="true">
        {WEEKDAYS.map((day, index) => <span key={`${day}${index}`}>{day}</span>)}
      </div>
      <div className="days" role="grid" aria-label={formatMonth(year, month)}>
        {monthCells(year, month).map((key, index) => {
          if (!key) return <span key={`e${index}`} />;
          const start = key === checkIn;
          const end = key === checkOut;
          const inRange = checkIn && checkOut && key > checkIn && key < checkOut;
          const day = Number(key.slice(-2));
          return (
            <button
              type="button"
              key={key}
              role="gridcell"
              aria-pressed={start || end}
              aria-label={key}
              className={`${start || end ? "endpoint" : ""} ${inRange ? "in-range" : ""} ${start ? "range-start" : ""} ${end ? "range-end" : ""}`}
              onClick={() => onSelect(key)}
            >
              <span>{day}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
