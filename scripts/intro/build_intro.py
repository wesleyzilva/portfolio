#!/usr/bin/env python3
"""Turns the raw recording of the 1-minute intro into the files the portfolio popup plays.

    python scripts/intro/build_intro.py <recording> [--lang en] [--captions en=auto.srt] [--poster-at 1.5] [--best]

For a recording in <lang>, it writes in public/intro/:
  intro-<lang>.mp4          up to 1280 px, H.264 + AAC, voice at -16 LUFS, fast start, silence trimmed at both ends
  intro-<lang>.jpg          the poster: the frame at --poster-at seconds
  intro-<lang>.<cap>.vtt    captions for each language with a script (scripts/intro/script.<cap>.txt)

Caption timing comes from the pauses in the recording. Each line of the script is one caption; the lines are spread
over the speech by their length, and each break moves into the nearest pause. Read the script line by line, with a
short pause between lines, and the captions land on time. The scripts have the same number of lines, so the other
languages reuse the timing line by line. A caption file from Clipchamp, Loom or YouTube (.srt or .vtt) replaces the
captions of one language with --captions <lang>=<file>; its times move with the trimmed start.

Needs ffmpeg and ffprobe on the PATH. Then list the files in src/data/introVideo.js (the script prints the entry).
"""

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public' / 'intro'
HERE = Path(__file__).resolve().parent
LANGS = ('en', 'pt')
MAX_LINE = 42  # characters per caption line, two lines per caption
LEAD, TAIL = 0.25, 0.6  # seconds kept before the first word and after the last one
SNAP_WINDOW = 1.4  # how far (seconds) a caption break may move to land in a pause


def run(cmd):
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        sys.exit(f'{cmd[0]} failed:\n{result.stderr[-2000:]}')
    return result


def probe(path):
    data = json.loads(run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)]).stdout)
    video = next((s for s in data['streams'] if s['codec_type'] == 'video'), None)
    if not video:
        sys.exit(f'{path} has no video stream')
    rotation = 0
    for side in video.get('side_data_list', []):
        rotation = int(side.get('rotation', rotation) or 0)
    width, height = int(video['width']), int(video['height'])
    if abs(rotation) in (90, 270):
        width, height = height, width
    return {
        'duration': float(data['format']['duration']),
        'width': width,
        'height': height,
        'audio': any(s['codec_type'] == 'audio' for s in data['streams']),
    }


def speech_segments(path, duration, noise, pause):
    """Where the voice is: the complement of what ffmpeg's silencedetect reports."""
    log = run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-vn', '-af', f'silencedetect=noise={noise}:d={pause}', '-f', 'null', '-']).stderr
    silences, start = [], None
    for line in log.splitlines():
        if (match := re.search(r'silence_start: (-?[\d.]+)', line)):
            start = max(0.0, float(match.group(1)))
        elif (match := re.search(r'silence_end: ([\d.]+)', line)) and start is not None:
            silences.append((start, float(match.group(1))))
            start = None
    if start is not None:
        silences.append((start, duration))
    segments, cursor = [], 0.0
    for begin, end in silences:
        if begin - cursor > 0.12:
            segments.append((cursor, begin))
        cursor = end
    if duration - cursor > 0.12:
        segments.append((cursor, duration))
    return segments


def encode(src, dst, start, length, has_audio, best):
    # The longer side stays at 1280 px or less, for landscape and portrait alike.
    scale = "scale='if(gte(iw,ih),min(1280,iw),-2)':'if(gte(iw,ih),-2,min(1280,ih))':flags=lanczos"
    cmd = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-ss', f'{start:.3f}', '-t', f'{length:.3f}', '-i', str(src),
           '-vf', f'{scale},fps=30,format=yuv420p',
           '-c:v', 'libx264', '-preset', 'slow' if best else 'veryfast', '-crf', '23' if best else '26',
           '-profile:v', 'high', '-g', '60', '-movflags', '+faststart']
    if has_audio:
        cmd += ['-af', 'highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000', '-c:a', 'aac', '-b:a', '96k', '-ac', '1']
    else:
        cmd += ['-an']
    run(cmd + [str(dst)])


def poster(video, dst, at):
    run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-ss', f'{at:.2f}', '-i', str(video), '-frames:v', '1', '-q:v', '3', str(dst)])


def read_script(lang):
    path = HERE / f'script.{lang}.txt'
    if not path.exists():
        return None
    return [line.strip() for line in path.read_text(encoding='utf-8').splitlines() if line.strip()]


def align(lines, segments):
    """Start and end of each line: spread over the speech by length, breaks moved into the nearest pause."""
    weights = [max(len(line), 1) for line in lines]
    total_weight = sum(weights)
    speech = sum(end - begin for begin, end in segments)

    def at(fraction):
        remaining = fraction * speech
        for begin, end in segments:
            if remaining <= end - begin:
                return begin + remaining
            remaining -= end - begin
        return segments[-1][1]

    cumulative, marks = 0, [0.0]
    for weight in weights:
        cumulative += weight
        marks.append(cumulative / total_weight)
    times = [at(mark) for mark in marks]
    pauses = [(segments[i][1], segments[i + 1][0]) for i in range(len(segments) - 1)]

    starts, ends = [segments[0][0]], []
    used = -1
    for k in range(1, len(lines)):
        target = times[k]
        best = None
        for index in range(used + 1, len(pauses)):
            begin, end = pauses[index]
            distance = abs((begin + end) / 2 - target)
            if distance <= SNAP_WINDOW and (best is None or distance < best[0]):
                best = (distance, index)
            if (begin + end) / 2 - target > SNAP_WINDOW:
                break
        if best:
            used = best[1]
            begin, end = pauses[used]
            ends.append(min(begin + 0.2, (begin + end) / 2))
            starts.append(max(end - 0.1, ends[-1]))
        else:
            ends.append(target)
            starts.append(target)
    ends.append(segments[-1][1] + 0.4)
    return list(zip(starts, ends)), len(pauses)


def wrap(text):
    if len(text) <= MAX_LINE:
        return text
    spaces = [i for i, char in enumerate(text) if char == ' ']
    middle = len(text) / 2
    fits = [i for i in spaces if i <= MAX_LINE and len(text) - i - 1 <= MAX_LINE]
    cut = min(fits or spaces, key=lambda i: abs(i - middle))
    return f'{text[:cut]}\n{text[cut + 1:]}'


def stamp(seconds):
    seconds = max(0.0, seconds)
    hours, rest = divmod(seconds, 3600)
    minutes, rest = divmod(rest, 60)
    return f'{int(hours):02d}:{int(minutes):02d}:{rest:06.3f}'


def parse_stamp(text):
    parts = text.replace(',', '.').split(':')
    seconds = float(parts[-1])
    if len(parts) > 1:
        seconds += int(parts[-2]) * 60
    if len(parts) > 2:
        seconds += int(parts[-3]) * 3600
    return seconds


def read_captions(path, shift):
    """Cues of an .srt or .vtt file, moved by the seconds trimmed from the start."""
    cues = []
    for block in re.split(r'\r?\n\s*\r?\n', Path(path).read_text(encoding='utf-8-sig').strip()):
        lines = block.splitlines()
        timing = next((i for i, line in enumerate(lines) if '-->' in line), None)
        if timing is None:
            continue
        begin, end = (part.strip().split()[0] for part in lines[timing].split('-->'))
        text = '\n'.join(lines[timing + 1:]).strip()
        start, stop = parse_stamp(begin) - shift, parse_stamp(end) - shift
        if text and stop > 0:
            cues.append((max(0.0, start), stop, text))
    return cues


def write_vtt(path, cues):
    body = ['WEBVTT', '']
    for number, (start, end, text) in enumerate(cues, 1):
        body += [str(number), f'{stamp(start)} --> {stamp(end)}', text, '']
    path.write_text('\n'.join(body), encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    parser.add_argument('recording', type=Path)
    parser.add_argument('--lang', choices=LANGS, default='en', help='language spoken in the recording')
    parser.add_argument('--captions', action='append', default=[], metavar='LANG=FILE', help='use this .srt/.vtt for one language')
    parser.add_argument('--poster-at', type=float, default=1.5, help='second of the trimmed video used as the poster')
    parser.add_argument('--noise', default='-35dB', help='below this level the recording counts as a pause')
    parser.add_argument('--pause', type=float, default=0.3, help='shortest pause, in seconds')
    parser.add_argument('--no-trim', action='store_true', help='keep the silence at both ends')
    parser.add_argument('--best', action='store_true', help='slower encode, a little better picture')
    args = parser.parse_args()

    if not args.recording.exists():
        sys.exit(f'{args.recording} not found')
    info = probe(args.recording)
    segments = speech_segments(args.recording, info['duration'], args.noise, args.pause) if info['audio'] else []
    if info['audio'] and not segments:
        sys.exit(f'No voice found above {args.noise}: try --noise -45dB')

    start, end = 0.0, info['duration']
    if segments and not args.no_trim:
        start = max(0.0, segments[0][0] - LEAD)
        end = min(info['duration'], segments[-1][1] + TAIL)
    segments = [(max(0.0, begin - start), min(end, finish) - start) for begin, finish in segments]

    OUT.mkdir(parents=True, exist_ok=True)
    video = OUT / f'intro-{args.lang}.mp4'
    encode(args.recording, video, start, end - start, info['audio'], args.best)
    cover = OUT / f'intro-{args.lang}.jpg'
    poster(video, cover, min(args.poster_at, max(0.0, end - start - 0.5)))

    overrides = {}
    for item in args.captions:
        lang, _, file = item.partition('=')
        if lang not in LANGS or not file:
            sys.exit(f'--captions expects LANG=FILE with LANG in {LANGS}, got "{item}"')
        overrides[lang] = read_captions(file, start)

    scripts = {lang: lines for lang in LANGS if (lines := read_script(lang))}
    base = scripts.get(args.lang)
    written, warnings = {}, []
    timings = None
    if base and segments:
        timings, pauses = align(base, segments)
        if pauses < len(base) - 1:
            warnings.append(f'{pauses} pauses for {len(base)} lines: some captions may drift. Pause between lines, or pass --captions {args.lang}=<file>.')
    for lang in LANGS:
        if lang in overrides:
            cues = overrides[lang]
        elif timings and lang in scripts:
            if len(scripts[lang]) != len(base):
                sys.exit(f'script.{lang}.txt has {len(scripts[lang])} lines and script.{args.lang}.txt has {len(base)}: they must match line by line')
            cues = [(begin, finish, wrap(line)) for (begin, finish), line in zip(timings, scripts[lang])]
        else:
            continue
        path = OUT / f'intro-{args.lang}.{lang}.vtt'
        write_vtt(path, cues)
        written[lang] = path

    final = probe(video)
    size = video.stat().st_size / 1024 / 1024
    if final['duration'] > 75:
        warnings.append(f'The video runs {final["duration"]:.0f} s: aim for about 60.')
    if size > 10:
        warnings.append(f'The video weighs {size:.1f} MB: the site test stops at 12 MB.')
    if final['height'] > final['width']:
        warnings.append('The video is portrait: the popup shows it with bars on the sides. Landscape (16:9) fills it.')

    rel = lambda path: path.relative_to(ROOT / 'public').as_posix()
    print(f'{rel(video)}: {final["width"]}x{final["height"]}, {final["duration"]:.1f} s, {size:.1f} MB (trimmed {start:.2f} s at the start)')
    print(f'{rel(cover)}: poster at {args.poster_at:.1f} s')
    for lang, path in written.items():
        print(f'{rel(path)}: {len(re.findall("-->", path.read_text(encoding="utf-8")))} captions')
    for warning in warnings:
        print(f'Warning: {warning}')
    captions = ', '.join(f"{lang}: '{rel(path)}'" for lang, path in written.items())
    print('\nIn src/data/introVideo.js, under videos:')
    print(f"  {args.lang}: {{\n    src: '{rel(video)}',\n    poster: '{rel(cover)}',\n    captions: {{ {captions} }},\n  }},")


if __name__ == '__main__':
    main()
