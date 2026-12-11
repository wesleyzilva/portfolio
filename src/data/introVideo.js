// src/data/introVideo.js
// The intro video that opens the site at the start of every visit: Wesley presents himself and invites the visitor
// to ask #askToTPM. Recorded files live in public/intro/ and come from scripts/intro/build_intro.py
// (scripts/intro/README.md says how). While `videos` is empty the intro stays off.
// `linkOnly: true` would limit it to ?intro=1 and #intro links.
export const introVideo = {
  version: 1,
  // One entry per recorded language. Captions: one file per language, timed to that recording.
  // en: {
  //   src: 'intro/intro-en.mp4',
  //   poster: 'intro/intro-en.jpg',
  //   captions: { en: 'intro/intro-en.en.vtt', pt: 'intro/intro-en.pt.vtt' },
  // },
  // Until the 1-minute video is recorded, the earlier Loom intro plays. Replace this entry with the recorded one.
  videos: {
    en: { loom: '3d9412b9affd42d4b438aa9bb0d58c21' },
  },
};
