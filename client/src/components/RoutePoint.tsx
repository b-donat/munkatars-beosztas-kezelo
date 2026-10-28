interface RoutePointProps {
  name: string;
  city: string;
  variant: "start" | "middle" | "end";
}

export default function RoutePoint({ name, city, variant }: RoutePointProps) {
  const dotClass =
    variant === "start"
      ? "bg-primary border-primary"
      : variant === "middle"
        ? "bg-white border-secondary"
        : "bg-secondary border-secondary";

  return (
    <div className="route-point d-flex align-items-start gap-3 position-relative">
      <span
        className={`route-point-dot border border-2 rounded-circle flex-shrink-0 mt-1 position-relative z-1 ${dotClass}`}
        aria-hidden="true"
      ></span>
      <div className="min-w-0">
        <div className="fw-bold text-break">{name}</div>

        <div className="small text-body-secondary text-break">{city}</div>
      </div>
    </div>
  );
}
