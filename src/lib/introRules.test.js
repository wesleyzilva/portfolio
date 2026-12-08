import test from 'node:test';
import assert from 'node:assert/strict';

import {
  autoOpenDecision,
  canAutoplay,
  captionTracks,
  loomEmbedUrl,
  markSeen,
  newProgressMarks,
  pickVideo,
  readSeen,
  watchStats,
} from './introRules.js';

const VIDEOS = {
  en: { src: 'intro/intro-en.mp4', poster: 'intro/intro-en.jpg', captions: { en: 'intro/intro-en.en.vtt', pt: 'intro/intro-en.pt.vtt' } },
};

test('the intro opens by itself once, on a plain visit', () => {
  assert.deepEqual(autoOpenDecision({ search: '', hash: '', seenVersion: null, version: 1 }), { open: true, reason: 'first_visit' });
  assert.equal(autoOpenDecision({ seenVersion: '1', version: 1 }).open, false);
  // A new recording (version 2) opens once for visitors who saw version 1.
  assert.equal(autoOpenDecision({ seenVersion: '1', version: 2 }).open, true);
});

test('a link opens it even after it was seen; ?intro=0 and section links do not', () => {
  assert.deepEqual(autoOpenDecision({ search: '?intro=1', seenVersion: '1', version: 1 }), { open: true, reason: 'link' });
  assert.equal(autoOpenDecision({ search: '?utm_source=linkedin&intro', version: 1 }).reason, 'link');
  assert.equal(autoOpenDecision({ hash: '#intro', seenVersion: '1', version: 1 }).reason, 'link');
  assert.equal(autoOpenDecision({ search: '?intro=0', version: 1 }).open, false);
  // Someone who came for #askToTPM or a section gets the section, not the popup.
  assert.deepEqual(autoOpenDecision({ hash: '#askToTPM', version: 1 }), { open: false, reason: 'deep_link' });
  assert.equal(autoOpenDecision({ hash: '#top', version: 1 }).open, true);
});

test('without a video the intro never opens', () => {
  assert.deepEqual(autoOpenDecision({ search: '?intro=1', ready: false }), { open: false, reason: 'not_ready' });
  assert.equal(pickVideo({}, 'en'), null);
});

test('the visitor gets their language: the video when recorded, otherwise the captions', () => {
  assert.equal(pickVideo(VIDEOS, 'pt').lang, 'en');
  assert.equal(pickVideo({ ...VIDEOS, pt: { src: 'intro/intro-pt.mp4', captions: {} } }, 'pt').lang, 'pt');
  const forPt = captionTracks(pickVideo(VIDEOS, 'pt'), 'pt');
  assert.deepEqual(forPt.map((track) => [track.lang, track.shown]), [['en', false], ['pt', true]]);
  assert.equal(forPt[1].label, 'Português');
  // A language without captions falls back to the captions of the video's own language.
  assert.deepEqual(captionTracks(pickVideo(VIDEOS, 'es'), 'es').filter((track) => track.shown).map((track) => track.lang), ['en']);
});

test('progress marks fire once each, and stats round', () => {
  assert.deepEqual(newProgressMarks(31, 60, []), [25, 50]);
  assert.deepEqual(newProgressMarks(46, 60, [25, 50]), [75]);
  assert.deepEqual(newProgressMarks(10, NaN, []), []);
  assert.deepEqual(watchStats(29.6, 60), { seconds_watched: 30, percent_watched: 49 });
  assert.deepEqual(watchStats(undefined, undefined), { seconds_watched: 0, percent_watched: 0 });
});

test('no autoplay when the visitor asked for less motion or less data', () => {
  assert.equal(canAutoplay({}), true);
  assert.equal(canAutoplay({ reducedMotion: true }), false);
  assert.equal(canAutoplay({ saveData: true }), false);
  assert.equal(canAutoplay({ effectiveType: '2g' }), false);
  assert.equal(canAutoplay({ effectiveType: 'slow-2g' }), false);
  assert.equal(canAutoplay({ effectiveType: '4g' }), true);
});

test('blocked storage never breaks the page', () => {
  const blocked = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); } };
  assert.equal(readSeen(blocked), null);
  assert.doesNotThrow(() => markSeen(blocked, 1));
  const memory = new Map();
  const storage = { getItem: (key) => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value) };
  markSeen(storage, 2);
  assert.equal(readSeen(storage), '2');
});

test('a Loom stand-in plays from a link only, muted when it starts by itself', () => {
  const stand = { en: { loom: '3d9412b9affd42d4b438aa9bb0d58c21' } };
  assert.equal(pickVideo(stand, 'pt').loom, '3d9412b9affd42d4b438aa9bb0d58c21');
  assert.deepEqual(autoOpenDecision({ linkOnly: true, version: 1 }), { open: false, reason: 'link_only' });
  assert.equal(autoOpenDecision({ linkOnly: true, search: '?intro=1', version: 1 }).open, true);
  assert.equal(autoOpenDecision({ linkOnly: true, hash: '#intro', version: 1 }).open, true);
  const muted = new URL(loomEmbedUrl('3d9412b9affd42d4b438aa9bb0d58c21'));
  assert.equal(muted.origin + muted.pathname, 'https://www.loom.com/embed/3d9412b9affd42d4b438aa9bb0d58c21');
  assert.equal(muted.searchParams.get('autoplay'), '1');
  assert.equal(muted.searchParams.get('muted'), '1');
  assert.equal(muted.searchParams.get('hideEmbedTopBar'), 'true');
  const sound = new URL(loomEmbedUrl('3d9412b9affd42d4b438aa9bb0d58c21', { sound: true }));
  assert.equal(sound.searchParams.get('autoplay'), '1');
  assert.equal(sound.searchParams.has('muted'), false);
  assert.equal(new URL(loomEmbedUrl('3d9412b9affd42d4b438aa9bb0d58c21', { autoplay: false })).searchParams.has('autoplay'), false);
});
