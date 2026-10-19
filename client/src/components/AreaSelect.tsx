interface Area {
  id: string;
  name: string;
}

interface AreaSelectProps {
  value: string;
  onChange: (value: string) => void;
  areas: Area[];
}

export default function AreaSelect({
  value,
  onChange,
  areas,
}: AreaSelectProps) {
  return (
    <select
      className="form-select"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Terület kiválasztása"
    >
      <option value="">Minden terület</option>

      {areas.map((a) => (
        <option key={a.id} value={a.id}>
          {a.name}
        </option>
      ))}
    </select>
  );
}
