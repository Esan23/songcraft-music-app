import { useEffect, useRef, useState } from 'react';
import { GENRES, MODELS } from './genres.js';
import { generate, getStatus } from './api.js';
import GenrePicker from './components/GenrePicker.jsx';
import TrackCard from './components/TrackCard.jsx';

const DONE = 'SUCCESS';
const FAILED = new Set([
  'CREATE_TASK_FAILED',
  'GENERATE_AUDIO_FAILED',
  'CALLBACK_EXCEPTION',
  'SENSITIVE_WORD_ERROR',
]);

const isActive = (job) => job.taskId && job.status !== DONE && !FAILED.has(job.status);

const FAV_KEY = 'songcraft:favorites';

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

let jobCounter = 0;

export default function App() {
  const [selected, setSelected] = useState(['pop']);
  const [mood, setMood] = useState('');
  const [instrumental, setInstrumental] = useState(false);
  const [model, setModel] = useState('V4_5');
  const [jobs, setJobs] = useState([]);
  const [favorites, setFavorites] = useState(loadFavorites);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Persist saved tracks so they survive reloads.
  useEffect(() => {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
    } catch {
      // localStorage unavailable (private mode, quota) — saving is best-effort.
    }
  }, [favorites]);

  const favoriteIds = new Set(favorites.map((f) => f.id));

  const toggleFavorite = (track, meta) => {
    setFavorites((prev) => {
      if (prev.some((f) => f.id === track.id)) {
        return prev.filter((f) => f.id !== track.id);
      }
      return [
        {
          id: track.id,
          title: track.title,
          tags: track.tags,
          audioUrl: track.audioUrl,
          streamAudioUrl: track.streamAudioUrl,
          imageUrl: track.imageUrl,
          duration: track.duration,
          prompt: track.prompt,
          genreLabel: meta.genreLabel,
          emoji: meta.emoji,
        },
        ...prev,
      ];
    });
  };

  // Keep the latest jobs available to the polling interval without re-creating it.
  const jobsRef = useRef(jobs);
  useEffect(() => {
    jobsRef.current = jobs;
  }, [jobs]);

  // Single long-lived poller: every 5s it refreshes any job that's still working.
  useEffect(() => {
    const interval = setInterval(async () => {
      const targets = jobsRef.current.filter(isActive);
      for (const job of targets) {
        try {
          const data = await getStatus(job.taskId);
          const tracks = data?.response?.sunoData ?? [];
          setJobs((prev) =>
            prev.map((j) =>
              j.key === job.key
                ? { ...j, status: data.status, tracks, error: data.errorMessage || null }
                : j,
            ),
          );
        } catch {
          // Transient network/proxy hiccup — leave the job active and retry next tick.
        }
      }
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleGenre = (id) => {
    setSelected((s) => (s.includes(id) ? s.filter((g) => g !== id) : [...s, id]));
  };

  const buildPrompt = (genre) => {
    const style = genre.style || genre.label.toLowerCase();
    const vibe = mood.trim();
    const text = vibe ? `A ${vibe} ${style} song` : `An original ${style} song`;
    return text.slice(0, 480); // non-custom mode caps the prompt at 500 chars
  };

  const handleGenerate = async () => {
    setError('');
    if (selected.length === 0) {
      setError('Pick at least one genre to start a playlist.');
      return;
    }
    setSubmitting(true);
    const created = [];
    for (const id of selected) {
      const genre = GENRES.find((g) => g.id === id);
      const base = {
        key: ++jobCounter,
        genreId: genre.id,
        genreLabel: genre.label,
        emoji: genre.emoji,
        tracks: [],
        error: null,
      };
      try {
        const taskId = await generate({
          customMode: false,
          instrumental,
          prompt: buildPrompt(genre),
          model,
        });
        created.push({ ...base, taskId, status: 'PENDING' });
      } catch (e) {
        created.push({ ...base, taskId: null, status: 'CREATE_TASK_FAILED', error: e.message });
      }
    }
    setJobs((prev) => [...created, ...prev]);
    setSubmitting(false);
  };

  const pending = jobs.filter((j) => isActive(j) && j.tracks.length === 0);
  const failed = jobs.filter((j) => FAILED.has(j.status));
  const trackItems = jobs.flatMap((j) =>
    j.tracks.map((t) => ({ track: t, job: j, id: `${j.key}-${t.id}` })),
  );

  return (
    <div className="app">
      <header className="hero">
        <div className="logo">🎵 SongCraft</div>
        <h1>Build a playlist in any genre — generated on demand.</h1>
        <p className="subtitle">
          Pick your sound, set a vibe, and the Suno AI composes original tracks just for you.
        </p>
      </header>

      <section className="studio">
        <div className="field">
          <label className="field-label">1. Choose your genres</label>
          <GenrePicker genres={GENRES} selected={selected} onToggle={toggleGenre} />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="mood">
            2. Set a vibe <span className="optional">(optional)</span>
          </label>
          <input
            id="mood"
            className="text-input"
            type="text"
            placeholder="e.g. dreamy late-night, high-energy summer, melancholic rainy day"
            value={mood}
            onChange={(e) => setMood(e.target.value)}
            maxLength={200}
          />
        </div>

        <div className="field options-row">
          <label className="toggle">
            <input
              type="checkbox"
              checked={instrumental}
              onChange={(e) => setInstrumental(e.target.checked)}
            />
            <span>Instrumental (no vocals)</span>
          </label>

          <label className="model-select">
            <span>Model</span>
            <select value={model} onChange={(e) => setModel(e.target.value)}>
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <button className="generate-btn" onClick={handleGenerate} disabled={submitting}>
          {submitting
            ? 'Sending to the studio…'
            : `Generate ${selected.length || 0} ${selected.length === 1 ? 'mix' : 'mixes'} →`}
        </button>
        <p className="hint">
          Each genre produces 2 tracks. A short stream is usually ready in ~30–40s; full audio in
          ~2–3 min.
        </p>
      </section>

      <section className="playlist">
        {pending.length > 0 && (
          <div className="pending-row">
            {pending.map((j) => (
              <div key={j.key} className="pending-chip">
                <span className="spinner" /> {j.emoji} {j.genreLabel} — composing…
              </div>
            ))}
          </div>
        )}

        {failed.length > 0 &&
          failed.map((j) => (
            <div key={j.key} className="error-banner small">
              {j.emoji} {j.genreLabel} failed: {j.error || j.status}
            </div>
          ))}

        {trackItems.length > 0 ? (
          <div className="track-grid">
            {trackItems.map(({ track, job, id }) => (
              <TrackCard
                key={id}
                track={track}
                genreLabel={job.genreLabel}
                emoji={job.emoji}
                isFavorite={favoriteIds.has(track.id)}
                onToggleFavorite={() => toggleFavorite(track, job)}
              />
            ))}
          </div>
        ) : (
          pending.length === 0 && (
            <div className="empty-state">
              <span className="empty-icon">🎶</span>
              <p>Your generated tracks will appear here.</p>
            </div>
          )
        )}
      </section>

      {favorites.length > 0 && (
        <section className="saved">
          <h2 className="section-title">❤ Saved library ({favorites.length})</h2>
          <div className="track-grid">
            {favorites.map((fav) => (
              <TrackCard
                key={fav.id}
                track={fav}
                genreLabel={fav.genreLabel}
                emoji={fav.emoji}
                isFavorite
                onToggleFavorite={() => toggleFavorite(fav, fav)}
              />
            ))}
          </div>
        </section>
      )}

      <footer className="footer">
        Tracks are AI-generated with Suno. Audio links expire ~15 days after creation.
      </footer>
    </div>
  );
}
