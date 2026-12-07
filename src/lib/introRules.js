// src/lib/introRules.js
// When the 1-minute intro opens by itself, which video and captions it plays, and what the visitor already saw.
// Plain functions, so `node --test` checks them without a browser.

export const INTRO_STORAGE_KEY = 'intro-video-seen';
export const PROGRESS_MARKS = [25, 50, 75];
export const CAPTION_LABELS = { en: 'English', pt: 'Português' };

const ON = /^(|1|true|yes|on)$/i;
const OFF = /^(0|false|no|off)$/i;

/**
 * Whether the intro opens by itself on this visit.
 * `?intro=1` and `#intro` always open it (a link to send someone); `?intro=0` never does.
 * Otherwise it opens once per video version, and not when the visitor came for a section (`#work`, `#askToTPM`).
 */
export function autoOpenDecision({ search = '', hash = '', seenVersion = null, version = 1, ready = true } = {}) {
  if (!ready) return { open: false, reason: 'not_ready' };
  const param = new URLSearchParams(search).get('intro');
  const anchor = hash.replace(/^#/, '');
  if ((param !== null && ON.test(param)) || anchor === 'intro') return { open: true, reason: 'link' };
  if (param !== null && OFF.test(param)) return { open: false, reason: 'link_off' };
  if (anchor && anchor !== 'top') return { open: false, reason: 'deep_link' };
  if (seenVersion !== null && Number(seenVersion) >= version) return { open: false, reason: 'seen' };
  return { open: true, reason: 'first_visit' };
}

/** The video in the visitor's language when it was recorded, otherwise the English one. */
export function pickVideo(videos = {}, lang = 'en') {
  const videoLang = videos[lang]?.src ? lang : videos.en?.src ? 'en' : Object.keys(videos).find((key) => videos[key]?.src);
  return videoLang ? { lang: videoLang, ...videos[videoLang] } : null;
}

/** Caption tracks, with the visitor's language shown by default (the video starts muted). */
export function captionTracks(video, lang = 'en') {
  const entries = Object.entries(video?.captions ?? {});
  const shown = entries.some(([key]) => key === lang) ? lang : video?.lang;
  return entries.map(([key, src]) => ({ lang: key, label: CAPTION_LABELS[key] ?? key, src, shown: key === shown }));
}

/** The 25, 50 and 75% marks crossed for the first time at this point of the video. */
export function newProgressMarks(currentTime, duration, already = []) {
  if (!duration || !Number.isFinite(duration)) return [];
  const percent = (currentTime / duration) * 100;
  return PROGRESS_MARKS.filter((mark) => percent >= mark && !already.includes(mark));
}

/** Seconds watched and how far, for the close and hand-off events. */
export function watchStats(currentTime = 0, duration = 0) {
  const seconds = Math.round(currentTime || 0);
  const percent = duration && Number.isFinite(duration) ? Math.min(100, Math.round(((currentTime || 0) / duration) * 100)) : 0;
  return { seconds_watched: seconds, percent_watched: percent };
}

/** Autoplay (muted) only when the visitor did not ask for less motion or less data. */
export function canAutoplay({ reducedMotion = false, saveData = false, effectiveType = '' } = {}) {
  return !reducedMotion && !saveData && !/(^|-)2g$/.test(effectiveType);
}

// Browser storage can be blocked (private mode, strict settings): the intro then simply opens again next time.
export function readSeen(storage, key = INTRO_STORAGE_KEY) {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function markSeen(storage, version, key = INTRO_STORAGE_KEY) {
  try {
    storage?.setItem(key, String(version));
  } catch {
    // Nothing to do: see readSeen.
  }
}
