#!/usr/bin/env node
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const HUSS_SRC = 'C:\\Users\\kaana\\.gemini\\antigravity\\scratch\\audio-master\\huss_huss_huss.ogg';
const OUT_DIR = path.join('public', 'audio', 'jerking_clean');
const TMP_DIR = path.join(OUT_DIR, 'tmp');
fs.mkdirSync(TMP_DIR, {recursive: true});

const HUSS_DUR = 0.85;
const RATE_USED = '+54%';

const LINES = [
  {id: 1, text: 'In this town, everyone is jerking except me. They chug turbo-espresso and glitch out while I lock in.'},
  {id: 2, text: 'Watch this, bro! Fifty shots at the crosswalk, full glitch!'},
  {id: 3, text: 'My neighbor Dave built a literal pyramid out of giant ketchup bottles.'},
  {id: 4, text: 'Mayor Barnaby keeps jerking a fishing rod into the emergency siren.'},
  {id: 5, text: 'And Grandpa Gus is levitating on a park bench doing the Jerk dance.'},
  {id: 6, text: 'Zero caffeine, pure brain. Filing taxes at light speed.'},
  {id: 7, text: 'Playing chess against a pigeon. Ten times smarter.'},
  {id: 8, text: 'Ha! Who needs a brain when you got fifty shots?'},
  {id: 9, text: 'Toby wrote fish for two plus two, I won Mayor fifty-zero!'},
  {id: 10, text: 'While you were glitching, I locked in.'},
  {id: 11, text: 'Next night, the whole street finally switched to water.'},
  {id: 12, text: 'Toby read upside down, and Gus played chess with a plant!'},
  {id: 13, text: "Nobody's twitching? Guess I can try one tiny espresso."},
  {id: 14, text: 'Two minutes later, a coffee tornado ate my golden crown.'},
  {id: 15, text: 'One giant lag spike, then a deadpan camera wink.'},
];

function ffprobeDur(file) {
  return Number(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file],
      {encoding: 'utf8'},
    ).trim(),
  );
}

/** Write mono or stereo 48kHz 16-bit PCM WAV directly in Node (instant, zero shell quoting issues) */
function writeWav(filePath, durationSec, sampleFn, gain = 0.65) {
  const sr = 48000;
  const numSamples = Math.floor(durationSec * sr);
  const dataBytes = numSamples * 4; // stereo 16-bit
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sr;
    const v = Math.max(-1, Math.min(1, sampleFn(t, i) * gain));
    const s = Math.round(v * 32767);
    buf.writeInt16LE(s, 44 + i * 4);
    buf.writeInt16LE(s, 44 + i * 4 + 2);
  }
  fs.writeFileSync(filePath, buf);
}

// 1. Process all 15 cached VO lines with broadcast vocal chain (NO atempo!)
const items = [];
for (const line of LINES) {
  const rawMp3 = path.join(TMP_DIR, `raw_54_${line.id}.mp3`);
  const procWav = path.join(OUT_DIR, `vo_${String(line.id).padStart(2, '0')}.wav`);
  execFileSync(
    'ffmpeg',
    [
      '-y', '-i', rawMp3,
      '-af', 'silenceremove=start_periods=1:start_threshold=-40dB:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-40dB:detection=peak,areverse,highpass=f=85,acompressor=threshold=-18dB:ratio=3:attack=5:release=60,equalizer=f=3000:width_type=o:width=1.5:g=2,dynaudnorm',
      '-ar', '48000', '-ac', '1', procWav,
    ],
    {stdio: 'ignore'},
  );
  const dur = ffprobeDur(procWav);
  items.push({...line, dur, file: `audio/jerking_clean/vo_${String(line.id).padStart(2, '0')}.wav`});
}

// 2. Lock each line to its target 42.0s window with >= 0.15s gap and exact HUSS! pockets
const TARGET_STARTS = [
  0.10, // 1: 0.10 -> 3.36
  4.60, // 2: 4.60 -> 6.75 (crosswalk 50X espresso @ frame 360 = 6.0s)
  7.00, // 3: 7.00 -> 9.20 (ketchup pyramid)
  9.90, // 4: 9.90 -> 12.13 (mayor siren)
  13.00, // 5: 13.00 -> 15.29 (levitating Gus)
  16.50, // 6: 16.50 -> 18.76 (after HUSS #1 @ 15.50..16.35)
  19.92, // 7: 19.92 -> 21.66 (chess vs pigeon @ frame 1230 = 20.5s, after HUSS #2 @ 18.92..19.77)
  21.85, // 8: 21.85 -> 23.56 (Toby taunt)
  24.80, // 9: 24.80 -> 26.85 (50-0 golden throne @ frame 1550 = 25.83s, after HUSS #3 @ 23.80..24.65)
  27.00, // 10: 27.00 -> 27.92 ("While you were glitching, I locked in.")
  28.35, // 11: 28.35 -> 30.07 (water era)
  31.80, // 12: 31.80 -> 33.56 (upside down book & plant chess @ frame 1980 = 33.0s, after HUSS #4 @ 30.80..31.65)
  33.72, // 13: 33.72 -> 35.77 (one tiny espresso)
  35.95, // 14: 35.95 -> 37.98 (disco coffee tornado @ frame 2240 = 37.33s)
  38.90, // 15: 38.90 -> 40.64 (lag spike & wink, before HUSS #5 @ 40.90..41.75)
];
const HUSS_STARTS = [15.50, 18.92, 23.80, 30.80, 40.90];
const HUSS_AFTER = [5, 6, 8, 11, 15];

const scheduled = items.map((it, i) => {
  const start = TARGET_STARTS[i];
  const end = start + it.dur;
  return {
    id: it.id,
    text: it.text,
    file: it.file,
    startSec: Number(start.toFixed(3)),
    endSec: Number(end.toFixed(3)),
    durSec: Number(it.dur.toFixed(3)),
    startFrame: Math.round(start * 60),
    endFrame: Math.round(end * 60),
    gapBeforeSec: 0,
  };
});
for (let i = 0; i < scheduled.length; i++) {
  scheduled[i].gapBeforeSec =
    i === 0 ? scheduled[i].startSec : Number((scheduled[i].startSec - scheduled[i - 1].endSec).toFixed(3));
}
const hussPockets = HUSS_STARTS.map((hs, idx) => ({
  index: idx + 1,
  afterLine: HUSS_AFTER[idx],
  startSec: hs,
  endSec: Number((hs + HUSS_DUR).toFixed(3)),
  startFrame: Math.round(hs * 60),
  endFrame: Math.round((hs + HUSS_DUR) * 60),
}));

// Assert >= 0.15s gap and zero overlap with HUSS!
for (let i = 1; i < scheduled.length; i++) {
  if (scheduled[i].gapBeforeSec < 0.15) {
    throw new Error(`Gap violation before line ${scheduled[i].id}: ${scheduled[i].gapBeforeSec}s`);
  }
}
for (const h of hussPockets) {
  for (const s of scheduled) {
    if (!(s.endSec + 0.14 <= h.startSec || s.startSec >= h.endSec + 0.14)) {
      throw new Error(`HUSS #${h.index} overlaps line ${s.id}`);
    }
  }
}

console.log('Total audio end:', hussPockets[4].endSec.toFixed(3), 's');
console.table(scheduled.map((s) => ({id: s.id, start: s.startSec, end: s.endSec, dur: s.durSec, gap: s.gapBeforeSec})));
console.table(hussPockets);

// 3. Trim huss_huss_huss.ogg tightly to 0.85s
const hussOut = path.join(OUT_DIR, 'huss_085.wav');
execFileSync('ffmpeg', ['-y', '-i', HUSS_SRC, '-t', String(HUSS_DUR), '-af', 'afade=t=out:st=0.72:d=0.13,loudnorm=I=-14:TP=-1.5:LRA=7', '-ar', '48000', '-ac', '2', hussOut], {stdio: 'ignore'});

// 4. Pure instrumental comedic pizzicato/flute BGM (0..26.6s) from intro_song.mp3
const bgmPizz = path.join(OUT_DIR, 'bgm_pizzicato.wav');
execFileSync(
  'ffmpeg',
  ['-y', '-stream_loop', '-1', '-i', path.join('public', 'audio', 'intro_song.mp3'), '-t', '26.60', '-af', 'volume=-18dB,afade=t=out:st=26.35:d=0.25', '-ar', '48000', '-ac', '2', bgmPizz],
  {stdio: 'ignore'},
);

// 5. Funky upbeat disco groove (3.4s)
writeWav(path.join(OUT_DIR, 'bgm_disco.wav'), 3.4, (t) => {
  const beat = t % 0.5;
  const off = (t + 0.25) % 0.5;
  const bassFreq = beat < 0.25 ? 110 : 220;
  const bass = Math.sin(2 * Math.PI * bassFreq * t) * Math.exp(-5 * (beat % 0.25));
  const chord = Math.sin(2 * Math.PI * 440 * t) * Math.exp(-16 * off) * 0.5;
  return (bass * 0.5 + chord) * 0.32;
}, 0.55);

// 6. Comedy SFX library
writeWav(path.join(OUT_DIR, 'sfx_slurp_zap.wav'), 0.8, (t) =>
  Math.sin(2 * Math.PI * (300 + 900 * t) * t) * Math.exp(-5 * t) * 0.6 +
  Math.sin(2 * Math.PI * (1400 + 350 * Math.sin(45 * t)) * t) * Math.exp(-4 * Math.max(0, t - 0.25)) * 0.45);

writeWav(path.join(OUT_DIR, 'sfx_ketchup_egypt.wav'), 0.9, (t) =>
  Math.sin(2 * Math.PI * 587.33 * t) * Math.exp(-4 * t) * 0.5 +
  Math.sin(2 * Math.PI * 698.46 * t) * Math.exp(-4 * Math.max(0, t - 0.18)) * 0.45 +
  Math.sin(2 * Math.PI * (240 - 140 * t) * t) * Math.exp(-9 * Math.max(0, t - 0.35)) * 0.5);

writeWav(path.join(OUT_DIR, 'sfx_klaxon.wav'), 0.55, (t) =>
  Math.sin(2 * Math.PI * 660 * t) * (1 + 0.4 * Math.sin(2 * Math.PI * 18 * t)) * Math.exp(-2 * t) * 0.55);

writeWav(path.join(OUT_DIR, 'sfx_sci_hum.wav'), 0.9, (t) =>
  Math.sin(2 * Math.PI * (180 + 200 * Math.sin(8 * t)) * t) * 0.45 +
  Math.sin(2 * Math.PI * 880 * t) * Math.exp(-6 * Math.max(0, t - 0.4)) * 0.3);

writeWav(path.join(OUT_DIR, 'sfx_keyboard_ding.wav'), 1.0, (t) =>
  Math.sin(2 * Math.PI * 1200 * t) * Math.exp(-30 * (t % 0.09)) * 0.45 +
  Math.sin(2 * Math.PI * 1760 * t) * Math.exp(-5 * Math.max(0, t - 0.55)) * 0.65);

writeWav(path.join(OUT_DIR, 'sfx_chess_pigeon.wav'), 0.8, (t) =>
  Math.sin(2 * Math.PI * 300 * t) * Math.exp(-18 * t) * 0.6 +
  Math.sin(2 * Math.PI * (420 + 40 * Math.sin(25 * t)) * t) * Math.exp(-3 * Math.max(0, t - 0.25)) * 0.45);

writeWav(path.join(OUT_DIR, 'sfx_crowd_laugh.wav'), 1.1, (t) =>
  Math.sin(2 * Math.PI * (280 + 60 * Math.sin(14 * t)) * t) * Math.abs(Math.sin(2 * Math.PI * 4.5 * t)) * 0.45);

writeWav(path.join(OUT_DIR, 'sfx_buzzer_pop.wav'), 0.75, (t) =>
  Math.sin(2 * Math.PI * 150 * t) * Math.exp(-3 * t) * 0.6 +
  Math.sin(2 * Math.PI * (400 + 1100 * t) * t) * Math.exp(-8 * Math.max(0, t - 0.35)) * 0.5);

writeWav(path.join(OUT_DIR, 'sfx_choir_chime.wav'), 1.1, (t) =>
  (Math.sin(2 * Math.PI * 523.25 * t) + Math.sin(2 * Math.PI * 659.25 * t) + Math.sin(2 * Math.PI * 783.99 * t)) * Math.exp(-2.2 * t) * 0.35);

writeWav(path.join(OUT_DIR, 'sfx_scratch.wav'), 0.35, (t) =>
  Math.sin(2 * Math.PI * (900 - 1600 * t) * t) * Math.exp(-6 * t) * 0.65);

writeWav(path.join(OUT_DIR, 'sfx_vine_boom.wav'), 0.95, (t) =>
  Math.sin(2 * Math.PI * (95 - 45 * t) * t) * Math.exp(-2.8 * t) * 0.95);

writeWav(path.join(OUT_DIR, 'sfx_tornado.wav'), 1.8, (t) =>
  Math.sin(2 * Math.PI * (120 + 160 * Math.sin(3 * t)) * t) * Math.sin((Math.PI * t) / 1.8) * 0.4);

writeWav(path.join(OUT_DIR, 'sfx_lag_boing.wav'), 0.55, (t) =>
  Math.sin(2 * Math.PI * (220 + 380 * Math.sin(18 * t)) * t) * Math.exp(-4.5 * t) * 0.65);

writeWav(path.join(OUT_DIR, 'sfx_wink_ding.wav'), 0.5, (t) =>
  Math.sin(2 * Math.PI * 2093 * t) * Math.exp(-5.5 * t) * 0.65);

const meta = {
  rateUsed: RATE_USED,
  atempo: 1.0,
  minGapSec: Math.min(...scheduled.slice(1).map((s) => s.gapBeforeSec)),
  hussPockets,
  lines: scheduled,
};

fs.writeFileSync(path.join('src', 'data', 'jerking-clean-timings.json'), JSON.stringify(meta, null, 2), 'utf8');
console.log('Saved src/data/jerking-clean-timings.json');
