// [Breakdown 1.1.3] Implement appointment status tracking, rescheduling, and cancellation
// Frontend: status badge (Pending, Confirmed, Rescheduled, Declined, Cancelled, Completed)
export default function Pill({ status, dot }) {
  return <span className={`pill ${status.toLowerCase()}`}>{dot && '● '}{status}</span>;
}
