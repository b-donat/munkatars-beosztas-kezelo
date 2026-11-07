interface SelectFilterOption<T extends string> {
  value: T;
  label: string;
}

interface SelectFilterProps<T extends string> {
  value: T;
  options: SelectFilterOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  disabled?: boolean;
}

export default function SelectFilter<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  className = "",
  disabled = false,
}: SelectFilterProps<T>) {
  return (
    <select
      className={`form-select shadow-sm ${className}`}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      aria-label={ariaLabel}
      disabled={disabled}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
