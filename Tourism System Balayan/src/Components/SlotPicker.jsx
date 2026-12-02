// [Breakdown 1.1.2] Date + time picker for one service, shared by booking (1.1.1) and rescheduling (1.1.3).
// Each response is tagged with the service/date it belongs to, so a slow, outdated response
// can never overwrite a newer one (the old screens had that race).
import { useEffect, useState } from 'react';
import Calendar from './Calendar.jsx';
import { getAvailability, getSlots } from '../api.js';
import { fmtTime, longDate, today } from '../utils.js';
import '../styles/picker.css';

export default function SlotPicker({ serviceId, date, time, onPick, current }) {
  const [month, setMonth] = useState(() => (date || today()).slice(0, 7));
  const [days, setDays] = useState({ key: '', map: {} });
  const [slots, setSlots] = useState({ key: '', list: [] });

  useEffect(() => {
    if (!serviceId) return undefined;
    const key = `${serviceId}|${month}`;
    let active = true;
    getAvailability(serviceId, month)
      .then((r) => { if (active) setDays({ key, map: r.days }); })
      .catch(() => { if (active) setDays({ key, map: {}, failed: true }); });
    return () => { active = false; };
  }, [serviceId, month]);

  useEffect(() => {
    if (!serviceId || !date) return undefined;
    const key = `${serviceId}|${date}`;
    let active = true;
    getSlots(serviceId, date)
      .then((r) => { if (active) setSlots({ key, list: r.slots }); })
      .catch(() => { if (active) setSlots({ key, list: [], failed: true }); });
    return () => { active = false; };
  }, [serviceId, date]);

  const dayMap = days.key === `${serviceId}|${month}` ? days.map : null;
  const slotList = date && slots.key === `${serviceId}|${date}` ? slots.list : null;
  const isCurrent = (t) => current && date === current.date && t === current.time;

  return (
    <div className="slot-picker">
      <div>
        <p className="field-label" id="date-label">Date</p>
        <Calendar
          month={month}
          setMonth={setMonth}
          days={dayMap}
          value={date}
          onPick={(d) => onPick({ date: d, time: '' })}
          labelledBy="date-label"
        />
        {days.failed && <p className="error-text">Couldn’t load the calendar. Check your connection.</p>}
      </div>

      <div>
        <p className="field-label" id="time-label">Time</p>
        {!date && <p className="hint slot-empty">Pick a date to see the open times.</p>}
        {date && !slotList && <p className="hint slot-empty" role="status">Loading times for {longDate(date)}…</p>}
        {slotList && slotList.length === 0 && (
          <p className="hint slot-empty">No open times on {longDate(date)}. Try another date.</p>
        )}
        {slotList && slotList.length > 0 && (
          <>
            <p className="hint">{longDate(date)}</p>
            <div className="slots" role="group" aria-labelledby="time-label">
              {slotList.map((s) => {
                const cur = isCurrent(s.time);
                const picked = time === s.time;
                return (
                  <button
                    key={s.time}
                    type="button"
                    className={`slot${picked ? ' is-picked' : ''}`}
                    disabled={s.full || cur}
                    aria-pressed={picked}
                    onClick={() => onPick({ date, time: s.time })}
                  >
                    <b>{fmtTime(s.time)}</b>
                    <small>{cur ? 'Your current time' : s.full ? 'Full' : `${s.left} left`}</small>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
