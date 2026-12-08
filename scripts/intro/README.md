# Intro video

The 1-minute video that opens the site: Wesley presents himself and invites the visitor to ask #askToTPM. When the video ends, the #askToTPM panel opens, ready for a question. The intro stays off until a video is listed in `src/data/introVideo.js`.

## Testing with the Loom intro

Until the new video is recorded, the earlier Loom intro stands in (`linkOnly: true` and a `loom` entry in `src/data/introVideo.js`).

- It opens only from `?intro=1` or `#intro`, never by itself, and the page shows no "Watch my 1-min intro" link.
- It plays in Loom's own player, muted at first. "Watch with sound" reloads the player with sound.
- Loom does not tell the page when the video ends, so the jump to #askToTPM happens only from the "Ask #askToTPM" button. The recorded video also jumps there when it ends.
- Captions and the progress events (25, 50, 75%, complete) exist only for the recorded video.

When the recorded video goes in, remove `linkOnly` and the `loom` entry. A test fails if the Loom stand-in loses `linkOnly`.

## What the visitor gets

- **First visit:** the intro opens by itself, 0.7 s after the page loads, once per video version. It does not open when the visitor scrolls, types or clicks first, or arrives on a section link (`#work`, `#askToTPM`).
- **Links:** `?intro=1` or `#intro` opens it at any time, which is the link to send in a message or an application. `?intro=0` keeps it closed. After the intro closes, the link stops opening it on reload; UTM tags stay.
- **Sound and captions:** browsers allow only muted autoplay, so the video starts muted with captions in the site language (EN or PT). "Watch with sound" restarts it from the beginning with sound. With reduced motion or data saver there is no autoplay, only a "Play the intro" button.
- **Next step:** "Ask #askToTPM", or the end of the video, opens the #askToTPM panel ready for a question. The references are LinkedIn, GitHub, the CV in the site language, "Results and projects" and email.
- **Coming back:** "Watch my 1-min intro" in the first screen and in Contact opens it again.

GA4 events:

| Event | Sent with |
|---|---|
| `intro_video_open` | `trigger`: auto, link, hero or contact |
| `intro_video_play` | — |
| `intro_video_sound_on` | `source` |
| `intro_video_progress` | 25, 50 or 75 |
| `intro_video_complete` | — |
| `intro_video_to_chat` | `trigger`: button or ended, plus seconds and percent watched |
| `intro_video_close` | how it closed, plus seconds and percent watched |
| `intro_video_skipped` | the visitor engaged before it opened |
| `intro_video_language` | — |
| `intro_video_error` | — |

Reference clicks use `external_link_click` and `cv_download_click` with `section: intro`.

## Record

- **What to say:** `script.en.txt`, and `script.pt.txt` for a Portuguese version.
  - One line is one caption: pause for half a second between lines and the captions land on time.
  - In English, say "R$500 million" as "500 million reais".
  - Every number in the script is on the site; `src/data/sync.test.js` fails if one of them leaves the results ledger.
- **Framing:** landscape 16:9, 1080p, 30 fps. Keep the camera at eye level and the light in front of you. Use a quiet room, with a headset or lapel mic: sound matters more than the picture.
- **Delivery:** start talking within the first second, look at the lens, and keep it to about 60 seconds.
- **Tools:** any app that exports MP4 or MOV works: Clipchamp (comes with Windows), the Windows Camera app, Loom, OBS, or a phone held sideways.

## Build

Needs ffmpeg:

```
python scripts/intro/build_intro.py recording.mp4 --lang en
```

The script writes these files to `public/intro/`:

- `intro-en.mp4`: up to 1280 px wide, H.264 and AAC, voice at −16 LUFS, with the silence at both ends trimmed;
- `intro-en.jpg`: the poster;
- `intro-en.en.vtt` and `intro-en.pt.vtt`: the captions, timed from the pauses in the recording.

Then:

1. Paste the entry the script prints into `videos` in `src/data/introVideo.js`.
2. Replace the Loom line in `public/llms.txt` with `https://wesleyzilva.github.io/portfolio/?intro=1`. The test asks for it.
3. Run `npm test`.

Options:

- `--captions en=auto.srt` uses captions from Clipchamp, Loom or YouTube, for when the recording strays from the script.
- `--poster-at 2.0` picks another frame for the poster.
- `--best` gives a slower encode with a slightly better picture.

For a new recording, bump `version` in `src/data/introVideo.js` so returning visitors see it once.
