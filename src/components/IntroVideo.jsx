// src/components/IntroVideo.jsx
// The 1-minute intro: Wesley presents himself, then the visitor goes straight to #askToTPM.
// Browsers allow only muted autoplay, so it starts muted with captions; "Watch with sound" restarts it with sound.
// When the video ends, the #askToTPM panel opens. The references stay one click away.
import React from 'react';
import { AgentPanel, cvHref } from './AgentConsole.jsx';
import { canAutoplay, captionTracks, loomEmbedUrl, newProgressMarks, pickVideo, watchStats } from '../lib/introRules.js';

const BASE = import.meta.env.BASE_URL;
const asset = (path) => `${BASE}${path}`;

const COPY = {
  en: {
    title: "Hi, I'm Wesley",
    role: 'Applied AI Engineer & Agentic TPM',
    lede: 'One minute on what I build and how I lead. Then ask #askToTPM anything about my profile: it answers from my CV, with the proof.',
    ask: 'Ask #askToTPM',
    sound: 'Watch with sound',
    play: 'Play the intro',
    close: 'Close the intro',
    video: "Wesley Silva's 1-minute intro",
    references: 'References',
    cv: 'CV in English (PDF)',
    results: 'Results and projects',
    email: 'Email',
    language: 'Language',
    error: 'The video did not load. #askToTPM and the references still work.',
  },
  pt: {
    title: 'Oi, eu sou o Wesley',
    role: 'Applied AI Engineer & Agentic TPM',
    lede: 'Um minuto sobre o que eu construo e como eu lidero. Depois, pergunte ao #askToTPM o que quiser sobre o meu perfil: ele responde a partir do meu CV, com a prova.',
    ask: 'Perguntar ao #askToTPM',
    sound: 'Assistir com som',
    play: 'Ver a apresentação',
    close: 'Fechar a apresentação',
    video: 'Apresentação de 1 minuto de Wesley Silva',
    references: 'Referências',
    cv: 'CV em português (PDF)',
    results: 'Resultados e projetos',
    email: 'E-mail',
    language: 'Idioma',
    error: 'O vídeo não carregou. O #askToTPM e as referências continuam funcionando.',
  },
};

const SoundIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
    <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
  </svg>
);

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

const environment = () => ({
  reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  saveData: navigator.connection?.saveData ?? false,
  effectiveType: navigator.connection?.effectiveType ?? '',
});

export default function IntroVideo({ open, videos, lang, onLangChange, onClose, onAsk, onTrack, cv, links, onCv, onLink, onSection }) {
  const c = COPY[lang] ?? COPY.en;
  const video = pickVideo(videos, lang);
  // A Loom stand-in plays in Loom's own player: no captions file, no progress, and no end to listen for.
  const isLoom = Boolean(video?.loom);
  const tracks = isLoom ? [] : captionTracks(video, lang);
  const shownLang = tracks.find((track) => track.shown)?.lang;
  const ref = React.useRef(null);
  const marks = React.useRef([]);
  const started = React.useRef(false);
  const openedAt = React.useRef(0);
  // starting: trying muted autoplay; muted: playing without sound; blocked: waiting for a click to play;
  // sound: the visitor turned the sound on; error: the file did not load.
  const [phase, setPhase] = React.useState('starting');
  const [loomSound, setLoomSound] = React.useState(false);
  const autoplayAllowed = React.useMemo(() => canAutoplay(environment()), [open]);

  const stats = React.useCallback(() => ({
    ...(isLoom ? {} : watchStats(ref.current?.currentTime, ref.current?.duration)),
    seconds_open: openedAt.current ? Math.round((Date.now() - openedAt.current) / 1000) : 0,
  }), [isLoom]);
  const context = { video_lang: video?.lang ?? 'none', lang, player: isLoom ? 'loom' : 'file' };

  const handleClose = React.useCallback((how) => onClose(how, stats()), [onClose, stats]);

  React.useEffect(() => {
    if (!open) return undefined;
    openedAt.current = Date.now();
    if (isLoom) {
      setLoomSound(false);
      setPhase(autoplayAllowed ? 'muted' : 'blocked');
      return () => setPhase('starting');
    }
    const element = ref.current;
    marks.current = [];
    started.current = false;
    if (!element) return undefined;
    element.muted = true;
    element.defaultMuted = true;
    // Reopened from "Watch my 1-min intro", it starts over: muted, from the beginning.
    const reset = () => {
      element.pause();
      setPhase('starting');
    };
    if (!autoplayAllowed) {
      setPhase('blocked');
      return reset;
    }
    setPhase('starting');
    element.play()
      .then(() => setPhase((current) => (current === 'starting' ? 'muted' : current)))
      .catch(() => setPhase((current) => (current === 'starting' ? 'blocked' : current)));
    return reset;
  }, [open, video?.src, isLoom, autoplayAllowed]);

  // A <track default> shows only on first load: switching language changes the captions on screen.
  React.useEffect(() => {
    const element = ref.current;
    if (!open || !element) return;
    for (const track of element.textTracks) track.mode = track.language === shownLang ? 'showing' : 'disabled';
  }, [open, shownLang, phase]);

  const playWithSound = () => {
    const from = phase;
    if (isLoom) {
      // The player reloads with sound and starts from the beginning; the click lets the browser play it with sound.
      setLoomSound(true);
      setPhase('sound');
      onTrack('intro_video_sound_on', { source: from === 'blocked' ? 'play_button' : 'sound_button', ...context });
      return;
    }
    const element = ref.current;
    if (!element) return;
    element.muted = false;
    // Whoever turns the sound on missed the start: it starts again.
    if (from === 'muted') element.currentTime = 0;
    element.play().catch(() => setPhase('blocked'));
    setPhase('sound');
    onTrack('intro_video_sound_on', { source: from === 'blocked' ? 'play_button' : 'sound_button', ...context });
  };

  const onPlay = () => {
    if (started.current) return;
    started.current = true;
    onTrack('intro_video_play', { muted: ref.current?.muted ?? true, ...context });
  };

  const onVolumeChange = () => {
    if (phase === 'muted' && ref.current && !ref.current.muted) {
      setPhase('sound');
      onTrack('intro_video_sound_on', { source: 'controls', ...context });
    }
  };

  const onTimeUpdate = () => {
    const element = ref.current;
    if (!element) return;
    const crossed = newProgressMarks(element.currentTime, element.duration, marks.current);
    for (const mark of crossed) {
      marks.current.push(mark);
      onTrack('intro_video_progress', { percent: mark, muted: element.muted, ...context });
    }
  };

  const onEnded = () => {
    onTrack('intro_video_complete', { muted: ref.current?.muted ?? true, ...context });
    onAsk('ended', stats());
  };

  const onError = () => {
    setPhase('error');
    onTrack('intro_video_error', context);
  };

  const goToSection = (id) => {
    handleClose(`section_${id}`);
    onSection(id);
  };

  return (
    <AgentPanel open={open} onClose={handleClose} labelledBy="intro-title" className="intro-dialog" backdropClassName="intro-backdrop">
      <div className="intro" lang={lang}>
        <div className={`intro-media is-${phase}`}>
          {/* First in the tab order: with the keyboard, sound is one Tab away, before the player controls. */}
          {phase === 'muted' || phase === 'blocked' ? (
            <button type="button" className={`intro-sound${phase === 'blocked' ? ' is-play' : ''}`} onClick={playWithSound}>
              {phase === 'blocked' ? <PlayIcon /> : <SoundIcon />}
              <span>{phase === 'blocked' ? c.play : c.sound}</span>
            </button>
          ) : null}
          {isLoom ? (
            <iframe
              className="intro-embed"
              src={loomEmbedUrl(video.loom, { autoplay: autoplayAllowed || loomSound, sound: loomSound })}
              title={c.video}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : video ? (
            <video
              ref={ref}
              className="intro-video"
              src={asset(video.src)}
              poster={video.poster ? asset(video.poster) : undefined}
              aria-label={c.video}
              controls={phase !== 'blocked' && phase !== 'error'}
              playsInline
              muted
              preload="metadata"
              onPlay={onPlay}
              onVolumeChange={onVolumeChange}
              onTimeUpdate={onTimeUpdate}
              onEnded={onEnded}
              onError={onError}
            >
              {tracks.map((track) => (
                <track key={track.lang} kind="captions" srcLang={track.lang} label={track.label} src={asset(track.src)} default={track.shown} />
              ))}
            </video>
          ) : null}
          {phase === 'error' ? <p className="intro-error" role="status">{c.error}</p> : null}
        </div>

        <div className="intro-body">
          <div className="lang-switch" role="group" aria-label={c.language}>
            {['en', 'pt'].map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                onClick={() => {
                  if (code !== lang) onTrack('intro_video_language', { lang: code });
                  onLangChange(code);
                }}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
          <h2 id="intro-title" className="intro-title">{c.title}</h2>
          <p className="intro-role">{c.role}</p>
          <p className="intro-lede">{c.lede}</p>
          <div className="intro-actions">
            <button type="button" className="button button-agent" onClick={() => onAsk('button', stats())}>{c.ask}</button>
          </div>
          <nav className="intro-refs" aria-labelledby="intro-refs-title">
            <h3 id="intro-refs-title" className="intro-refs-title">{c.references}</h3>
            <ul>
              <li><a href={links.linkedin} target="_blank" rel="noreferrer" onClick={() => onLink('LinkedIn', links.linkedin)}>LinkedIn</a></li>
              <li><a href={links.github} target="_blank" rel="noreferrer" onClick={() => onLink('GitHub', links.github)}>GitHub</a></li>
              <li><a href={cvHref(cv.fileName)} download lang={cv.lang} onClick={() => onCv(cv)}>{c.cv}</a></li>
              <li>
                <a href="#results" onClick={(event) => { event.preventDefault(); goToSection('results'); }}>{c.results}</a>
              </li>
              <li><a href={links.email} onClick={() => onLink('Email', 'mailto')}>{c.email}</a></li>
            </ul>
          </nav>
        </div>

        <button type="button" className="intro-close" aria-label={c.close} onClick={() => handleClose('button')}>
          <CloseIcon />
        </button>
      </div>
    </AgentPanel>
  );
}
