// src/data/introVideo.js
// The 1-minute intro that opens the site: Wesley presents himself and invites the visitor to ask #askToTPM.
// The files live in public/intro/ and come from scripts/intro/build_intro.py (scripts/intro/README.md says how).
// While `videos` is empty the intro stays off: no popup and no "Watch my 1-min intro" links.
// Bump `version` when the video is re-recorded, so a visitor who saw the old one sees the new one once.
export const introVideo = {
  version: 1,
  // Test while the 1-minute video is recorded: the earlier Loom intro stands in, and it opens only from a link
  // (?intro=1 or #intro), never by itself. When the recorded video goes in, remove `linkOnly` and the Loom entry.
  linkOnly: true,
  // One entry per recorded language. Captions: one file per language, timed to that recording.
  // en: {
  //   src: 'intro/intro-en.mp4',
  //   poster: 'intro/intro-en.jpg',
  //   captions: { en: 'intro/intro-en.en.vtt', pt: 'intro/intro-en.pt.vtt' },
  // },
  videos: {
    en: { loom: '3d9412b9affd42d4b438aa9bb0d58c21' },
  },
};
