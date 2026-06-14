export default function GenrePicker({ genres, selected, onToggle }) {
  return (
    <div className="genre-grid">
      {genres.map((g) => {
        const active = selected.includes(g.id);
        return (
          <button
            key={g.id}
            type="button"
            className={`genre-chip${active ? ' active' : ''}`}
            aria-pressed={active}
            onClick={() => onToggle(g.id)}
          >
            <span className="genre-emoji">{g.emoji}</span>
            <span className="genre-label">{g.label}</span>
          </button>
        );
      })}
    </div>
  );
}
