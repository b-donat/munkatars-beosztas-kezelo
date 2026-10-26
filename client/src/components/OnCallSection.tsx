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
      className="d-flex align-items-center justify-content-between gap-3 rounded border border-secondary bg-secondary-subtle px-3 py-2"
      aria-label={`${formattedDate}: ügyelet, ${formattedCallPeriod}`}
    >
      <div className="d-flex align-items-center gap-2 min-w-0">
        <i
          className="bi bi-telephone-forward fs-4 text-secondary flex-shrink-0"
          aria-hidden="true"
        />

        <div className="min-w-0">
          <div className="fw-bold">Ügyelet</div>
          <div className="small text-body-secondary text-capitalize">
            {formattedDate}
          </div>
        </div>
      </div>

      <span className="badge bg-secondary text-white text-nowrap">
        {formattedCallPeriod}
      </span>
    </aside>
  );
}
