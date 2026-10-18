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
    <div className="input-group shadow-small">
      <input
        type="text"
        className="form-control"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <span className=" input-group-text border-end-0 bg-white">
        <i className="bi bi-search" aria-hidden="true" />
      </span>
    </div>
  );
}
