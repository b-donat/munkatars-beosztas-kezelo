import type { ReactNode } from "react";

import type { ManagerCleaningTaskFilter } from "../../types/managerCleaningTaskFilter";

interface CleaningTaskFilterButtonProps {
  filter: ManagerCleaningTaskFilter;
  activeFilter: ManagerCleaningTaskFilter;
  count: number;
  children: ReactNode;
  mobileLabel?: ReactNode;
  inactiveClassName?: string;
  activeClassName?: string;
  onSelect: (filter: ManagerCleaningTaskFilter) => void;
}

export default function CleaningTaskFilterButton({
  filter,
  activeFilter,
  count,
  children,
  mobileLabel,
  inactiveClassName = "btn-light border",
  activeClassName = "btn-primary",
  onSelect,
}: CleaningTaskFilterButtonProps) {
  const active = activeFilter === filter;

  return (
    <button
      type="button"
      className={`btn btn-sm rounded-2 w-100 px-1 px-sm-3 py-1 fw-semibold lh-sm text-nowrap ${
        active ? activeClassName : inactiveClassName
      }`}
      aria-pressed={active}
      onClick={() => onSelect(filter)}
    >
      {mobileLabel ? (
        <>
          <span className="d-sm-none">
            {mobileLabel}: {count}
          </span>

          <span className="d-none d-sm-inline">
            {children}: {count}
          </span>
        </>
      ) : (
        <>
          {children}: {count}
        </>
      )}
    </button>
  );
}
