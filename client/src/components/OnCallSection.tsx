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
      className="d-flex align-items-start gap-3 rounded border border-secondary bg-secondary-subtle p-3"
      aria-label={`${formattedDate}: ügyeletes szolgálat, ${formattedCallPeriod}`}
    >
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0 bg-secondary text-white p-3"
        aria-hidden="true"
      >
        <i className="bi bi-telephone-forward" />
      </div>
      <div className="min-w-0">
        <div className="small text-body-secondary text-capitalize">
          {formattedDate}
        </div>

        <div className="fw-bold">Ügyelet</div>
        <div className="fw-semibold">{formattedCallPeriod}</div>
        {onCallDay.note && (
          <div className="small text-body-secondary mt-1">{onCallDay.note}</div>
        )}
      </div>
    </aside>
  );
}
