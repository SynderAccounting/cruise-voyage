interface PackingItemProps {
  name: string;
  packed: boolean;
  onToggle: () => void;
}

export function PackingItem({ name, packed, onToggle }: PackingItemProps) {
  return (
    <div className={packed ? "item done" : "item"} onClick={onToggle}>
      <span className="box" />
      <span className="label">{name}</span>
    </div>
  );
}
