interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

export default function SearchInput({
  value,
  onChange,
  placeholder = "Keresés...",
  ariaLabel = "Keresés",
  disabled = false,
  className = "",
}: SearchInputProps) {
  return (
    <div className={`input-group search-group shadow-sm ${className}`}>
      <input
        type="search"
        className="form-control"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        disabled={disabled}
      />

      <span className="input-group-text bg-white" aria-hidden="true">
        <i className="bi bi-search" />
      </span>
    </div>
  );
}
