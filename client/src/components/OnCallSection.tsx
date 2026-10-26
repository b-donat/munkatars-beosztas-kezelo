import type { DriverOnCallDay } from "../types/transport";

interface OnCallSectionProps {
  onCallDay: DriverOnCallDay;
}

export default function OnCallSection({ onCallDay }: OnCallSectionProps) {
  const formattedDate = new Date(
    `${onCallDay.date}T00:00:00`,
  ).toLocaleDateString("hu-HU", {
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  const formattedCallPeriod =
    onCallDay.startTime && onCallDay.endTime
      ? onCallDay.endTime < onCallDay.startTime
        ? `${onCallDay.startTime}-${onCallDay.endTime} (másnap)`
        : `${onCallDay.startTime}-${onCallDay.endTime}`
      : "Egész nap";

  return (
    <aside
      className="d-flex align-items-center justify-content-between gap-3 rounded border border-secondary bg-white px-3 py-2 shadow-sm"
      aria-label={`${formattedDate}: ügyelet, ${formattedCallPeriod}`}
    >
      <div className="d-flex align-items-center gap-2 min-w-0 flex-grow-1">
        <i
          className="bi bi-telephone-forward fs-4 text-secondary flex-shrink-0"
          aria-hidden="true"
        />

        <div className="min-w-0">
          <div className="d-flex flex-wrap align-items-baseline gap-2">
            <span className="fw-bold">Ügyelet</span>
            <span className="small text-body-secondary">{formattedDate}</span>
          </div>
        </div>
      </div>

      <span className="badge bg-secondary text-white text-nowrap">
        {formattedCallPeriod}
      </span>
    </aside>
  );
}
