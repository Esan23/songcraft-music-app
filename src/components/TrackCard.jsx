import { useState } from 'react';

function formatDuration(seconds) {
  if (!seconds) return null;
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function TrackCard({ track, genreLabel, emoji, isFavorite, onToggleFavorite }) {
  const [showLyrics, setShowLyrics] = useState(false);
  const src = track.audioUrl || track.streamAudioUrl;
  const duration = formatDuration(track.duration);
  const lyrics = (track.prompt || '').trim();

  return (
    <article className="track-card">
      <div
        className="track-art"
        style={track.imageUrl ? { backgroundImage: `url(${track.imageUrl})` } : undefined}
      >
        {!track.imageUrl && <span className="track-art-fallback">{emoji || '♪'}</span>}
        <span className="track-art-badge">{emoji} {genreLabel}</span>
        <button
          type="button"
          className={`fav-btn${isFavorite ? ' active' : ''}`}
          onClick={onToggleFavorite}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? 'Remove from saved' : 'Save track'}
          title={isFavorite ? 'Remove from saved' : 'Save track'}
        >
          {isFavorite ? '♥' : '♡'}
        </button>
      </div>
      <div className="track-body">
        <h3 className="track-title">{track.title || 'Untitled'}</h3>
        {track.tags && <p className="track-tags">{track.tags}</p>}
        {src ? (
          <audio className="track-audio" controls preload="none" src={src} />
        ) : (
          <div className="track-rendering">Rendering audio…</div>
        )}
        <div className="track-actions">
          {duration && <span className="track-duration">{duration}</span>}
          {lyrics && (
            <button type="button" className="link-btn" onClick={() => setShowLyrics((v) => !v)}>
              {showLyrics ? 'Hide lyrics' : 'Lyrics'}
            </button>
          )}
          {track.audioUrl && (
            <a
              className="link-btn"
              href={track.audioUrl}
              download
              target="_blank"
              rel="noopener noreferrer"
            >
              Download
            </a>
          )}
        </div>
        {showLyrics && lyrics && <pre className="track-lyrics">{lyrics}</pre>}
      </div>
    </article>
  );
}
