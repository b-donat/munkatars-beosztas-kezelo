interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  mobilePlaceholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

export default function SearchInput({
  value,
  onChange,
  placeholder = "Keresés...",
  mobilePlaceholder,
  ariaLabel = "Keresés",
  disabled = false,
  className = "",
}: SearchInputProps) {
  return (
    <>
      {mobilePlaceholder && (
        <div
          className={`input-group search-group shadow-sm d-sm-none ${className}`}
        >
          <input
            type="search"
            className="form-control min-w-0"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={mobilePlaceholder}
            aria-label={ariaLabel}
            disabled={disabled}
          />

          <span className="input-group-text bg-white" aria-hidden="true">
            <i className="bi bi-search" />
          </span>
        </div>
      )}

      <div
        className={`input-group search-group shadow-sm ${
          mobilePlaceholder ? "d-none d-sm-flex" : ""
        } ${className}`}
      >
        <input
          type="search"
          className="form-control min-w-0"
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
    </>
  );
}
