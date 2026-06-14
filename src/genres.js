// Genre catalog used for the picker. `style` overrides the Suno prompt wording
// when the display label isn't the phrase we want the model to hear.
export const GENRES = [
  { id: 'classical', label: 'Classical', emoji: '🎻' },
  { id: 'pop', label: 'Pop', emoji: '🎤' },
  { id: 'rock', label: 'Rock', emoji: '🎸' },
  { id: 'metal', label: 'Heavy Metal', emoji: '🤘', style: 'heavy metal' },
  { id: 'hiphop', label: 'Hip-Hop', emoji: '🎧', style: 'hip hop' },
  { id: 'reggaeton', label: 'Reggaeton', emoji: '🔥' },
  { id: 'jazz', label: 'Jazz', emoji: '🎷' },
  { id: 'edm', label: 'EDM', emoji: '🎛️', style: 'electronic dance' },
  { id: 'country', label: 'Country', emoji: '🤠' },
  { id: 'rnb', label: 'R&B', emoji: '💜', style: 'r&b soul' },
  { id: 'lofi', label: 'Lo-Fi', emoji: '☕', style: 'lofi chillhop' },
  { id: 'reggae', label: 'Reggae', emoji: '🌴' },
];

// Suno model versions exposed in the UI (newest first).
export const MODELS = [
  { id: 'V4_5', label: 'V4.5 (balanced)' },
  { id: 'V5', label: 'V5 (newest)' },
  { id: 'V4_5PLUS', label: 'V4.5+ (richer)' },
  { id: 'V4', label: 'V4 (fastest)' },
];
