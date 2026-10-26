interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchInput({
  value,
  onChange,
  placeholder = "Keresés...",
}: SearchInputProps) {
  return (
    <div className="input-group search-group shadow-sm">
      <input
        type="search"
        className="form-control"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <span className=" input-group-text bg-white">
        <i className="bi bi-search" aria-hidden="true" />
      </span>
    </div>
  );
}
