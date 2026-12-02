// [Breakdown 1.1.3] Status badge: Pending, Confirmed, Rescheduled, Declined, Cancelled, Completed, No-show
export default function Pill({ status }) {
  return <span className={`pill ${status.toLowerCase()}`}>{status}</span>;
}
