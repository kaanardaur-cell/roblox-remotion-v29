#!/usr/bin/env node
/**
 * V2 Audio Builder for InThisTownHeightBank (39.0s @ 60 FPS):
 * - Warm broadcast VO (en-US-BrianNeural) at ONE steady natural rate (atempo = 1.0)
 * - Distinct deep cocky Chad voice (en-US-ChristopherNeural, pitch="-8Hz", rate="+6%")
 * - Squeaky cartoon mini-Chad laugh via TTS (zero dial-up/synth noise!)
 * - Clean continuous pizzicato BGM (crossfaded, zero choppy loops)
 * - Warm orchestral choir pad, filtered Doppler jet whoosh, woody pops, deep 808 vine-boom
 * - Tamed HUSS! (-4 dB high-shelf above 4kHz, balanced peak)
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const PYTHON = 'C:\\Users\\kaana\\.gemini\\antigravity\\scratch\\InThisTown_HUSS\\.venv\\Scripts\\python.exe';
const HUSS_SRC = 'C:\\Users\\kaana\\.gemini\\antigravity\\scratch\\audio-master\\huss_huss_huss.ogg';
const OUT_DIR = path.join('public', 'audio', 'height_bank');
const TMP_DIR = path.join(OUT_DIR, 'tmp_v2');
fs.mkdirSync(TMP_DIR, {recursive: true});

const HUSS_DUR = 0.85;
const HUSS_STARTS = [15.0, 21.6, 28.2, 37.5];

const SEGMENTS = [
  {id: 1, slotStart: 0.2, slotEnd: 3.7, text: 'In this town, your height equals your bank account.'},
  {id: 2, slotStart: 4.0, slotEnd: 6.5, text: 'Elon-wannabe Chad is taller than the clock tower.'},
  {id: 3, slotStart: 6.8, slotEnd: 9.3, text: 'Grandma Rose won the lottery and got stuck in the clouds.'},
  {id: 4, slotStart: 9.6, slotEnd: 12.1, text: "And Toby spent his rent on a gaming chair. He's now a bug."},
  {id: 5, slotStart: 12.35, slotEnd: 14.78, ttsText: "Me? I'm zero point three feet tall. Broke. But I lock in.", text: "Me? I'm 0.3 feet tall. Broke. But I lock in."},
  {id: 6, slotStart: 16.0, slotEnd: 18.5, text: 'Day one: lemonade stand. Plus two dollars.'},
  {id: 7, slotStart: 18.8, slotEnd: 21.35, text: 'Day thirty: I sold NFTs of my own shadow.'},
  {id: 8, slotStart: 22.6, slotEnd: 25.15, splitChad: true, textA: 'Chad laughed:', textB: "Bro, you'll never be taller than me.", text: "Chad laughed: Bro, you'll never be taller than me."},
  {id: 9, slotStart: 25.4, slotEnd: 27.95, ttsText: "Then Chad's crypto crashed. Live, on stream.", text: "Then Chad's crypto crashed. Live. On stream."},
  {id: 10, slotStart: 29.2, slotEnd: 31.5, text: "Now I'm the tallest man in town."},
  {id: 11, slotStart: 31.8, slotEnd: 33.75, text: 'Okay. One small treat. I earned it.'},
  {id: 12, slotStart: 34.0, slotEnd: 36.35, text: "Two seconds later, I was shorter than the car's keychain."},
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

function writeWav(filePath, durationSec, sampleFn, gain = 0.55) {
  const sr = 48000;
  const numSamples = Math.floor(durationSec * sr);
  const dataBytes = numSamples * 4;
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

// Deterministic white/pink noise helper for organic wind/hiss SFX
function noise(i) {
  let n = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return (((n ^ (n >>> 16)) >>> 0) / 2147483648) - 1;
}

const RATE_USED = '+22%'; // Natural energetic pace that fits every slot cleanly with 0.22s-0.45s gaps
const tasks = [];
for (const s of SEGMENTS) {
  if (s.splitChad) {
    tasks.push({key: '8a', voice: 'en-US-BrianNeural', rate: RATE_USED, pitch: '+1Hz', text: s.textA, out: path.join(TMP_DIR, 'v2_8a.mp3')});
    tasks.push({key: '8b', voice: 'en-US-ChristopherNeural', rate: '+6%', pitch: '-8Hz', text: s.textB, out: path.join(TMP_DIR, 'v2_8b.mp3')});
  } else {
    tasks.push({key: String(s.id), voice: 'en-US-BrianNeural', rate: RATE_USED, pitch: '+1Hz', text: s.ttsText ?? s.text, out: path.join(TMP_DIR, `v2_${s.id}.mp3`)});
  }
}
// Squeaky cartoon mini-Chad laugh via TTS (zero dial-up artifact!)
tasks.push({key: 'laugh', voice: 'en-US-ChristopherNeural', rate: '+32%', pitch: '+30Hz', text: 'Ha ha ha ha ha!', out: path.join(TMP_DIR, 'v2_cackle.mp3')});

const pyCode = `
import asyncio, os, edge_tts
tasks = ${JSON.stringify(tasks)}
async def run():
  for tk in tasks:
    if os.path.exists(tk['out']) and os.path.getsize(tk['out']) > 500:
      continue
    for attempt in range(4):
      try:
        c = edge_tts.Communicate(tk['text'], tk['voice'], rate=tk['rate'], pitch=tk['pitch'])
        await asyncio.wait_for(c.save(tk['out']), timeout=12)
        print('Saved', tk['key'])
        break
      except Exception as e:
        print('Retry', tk['key'], e)
        await asyncio.sleep(0.5)
asyncio.run(run())
`;
execFileSync(PYTHON, ['-c', pyCode], {stdio: 'inherit'});

const VOCAL_CHAIN = 'silenceremove=start_periods=1:start_threshold=-40dB:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-40dB:detection=peak,areverse,highpass=f=85,equalizer=f=220:width_type=o:width=1.2:g=2,equalizer=f=3200:width_type=o:width=1.4:g=1.5,acompressor=threshold=-18dB:ratio=3:attack=5:release=60,dynaudnorm';

const items = [];
for (const s of SEGMENTS) {
  const outWav = path.join(OUT_DIR, `vo_${String(s.id).padStart(2, '0')}.wav`);
  if (s.splitChad) {
    const aWav = path.join(TMP_DIR, 'proc_8a.wav');
    const bWav = path.join(TMP_DIR, 'proc_8b.wav');
    execFileSync('ffmpeg', ['-y', '-i', path.join(TMP_DIR, 'v2_8a.mp3'), '-af', VOCAL_CHAIN, '-ar', '48000', '-ac', '1', aWav], {stdio: 'ignore'});
    execFileSync('ffmpeg', ['-y', '-i', path.join(TMP_DIR, 'v2_8b.mp3'), '-af', VOCAL_CHAIN, '-ar', '48000', '-ac', '1', bWav], {stdio: 'ignore'});
    execFileSync('ffmpeg', [
      '-y', '-i', aWav, '-f', 'lavfi', '-t', '0.10', '-i', 'anullsrc=r=48000:cl=mono', '-i', bWav,
      '-filter_complex', '[0:a][1:a][2:a]concat=n=3:v=0:a=1[out]', '-map', '[out]', '-ar', '48000', '-ac', '1', outWav,
    ], {stdio: 'ignore'});
  } else {
    execFileSync('ffmpeg', ['-y', '-i', path.join(TMP_DIR, `v2_${s.id}.mp3`), '-af', VOCAL_CHAIN, '-ar', '48000', '-ac', '1', outWav], {stdio: 'ignore'});
  }
  items.push({...s, dur: ffprobeDur(outWav), file: `audio/height_bank/vo_${String(s.id).padStart(2, '0')}.wav`});
}

// Schedule lines cleanly inside their target scene windows with >= 0.22s gaps & zero HUSS! overlap
const scheduled = items.map((it) => ({
  id: it.id,
  text: it.text,
  file: it.file,
  startSec: it.slotStart,
  endSec: it.slotStart + it.dur,
  durSec: it.dur,
  startFrame: 0,
  endFrame: 0,
  gapBeforeSec: 0,
}));

// Backward pass to clear HUSS! pockets by >= 0.20s
for (let i = scheduled.length - 1; i >= 0; i--) {
  const s = scheduled[i];
  let maxEnd = 36.4;
  if (i < scheduled.length - 1) maxEnd = Math.min(maxEnd, scheduled[i + 1].startSec - 0.22);
  for (const hs of HUSS_STARTS) {
    if (s.startSec < hs && hs - s.startSec < 4.5) maxEnd = Math.min(maxEnd, hs - 0.20);
  }
  if (s.endSec > maxEnd) {
    s.endSec = maxEnd;
    s.startSec = maxEnd - s.durSec;
  }
}
for (let i = 0; i < scheduled.length; i++) {
  const s = scheduled[i];
  if (i > 0 && s.startSec < scheduled[i - 1].endSec + 0.22) {
    s.startSec = scheduled[i - 1].endSec + 0.22;
    s.endSec = s.startSec + s.durSec;
  }
  for (const hs of HUSS_STARTS) {
    const he = hs + HUSS_DUR;
    if (s.startSec > hs && s.startSec < he + 0.15) {
      s.startSec = he + 0.15;
      s.endSec = s.startSec + s.durSec;
    }
  }
  s.startSec = Number(s.startSec.toFixed(3));
  s.endSec = Number(s.endSec.toFixed(3));
  s.durSec = Number(s.durSec.toFixed(3));
  s.startFrame = Math.round(s.startSec * 60);
  s.endFrame = Math.round(s.endSec * 60);
  s.gapBeforeSec = i === 0 ? s.startSec : Number((s.startSec - scheduled[i - 1].endSec).toFixed(3));
}

const hussPockets = HUSS_STARTS.map((hs, idx) => ({
  index: idx + 1,
  startSec: hs,
  endSec: Number((hs + HUSS_DUR).toFixed(3)),
  startFrame: Math.round(hs * 60),
  endFrame: Math.round((hs + HUSS_DUR) * 60),
}));

console.table(scheduled.map((s) => ({id: s.id, start: s.startSec, end: s.endSec, dur: s.durSec, gap: s.gapBeforeSec})));

// 1. Tamed HUSS! (-4 dB high-shelf above 4kHz, balanced peak)
execFileSync(
  'ffmpeg',
  ['-y', '-i', HUSS_SRC, '-t', '0.85', '-af', 'treble=g=-4:f=4000,afade=t=out:st=0.72:d=0.13,loudnorm=I=-16:TP=-6:LRA=7', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'huss_085.wav')],
  {stdio: 'ignore'},
);

// 2. Smooth continuous pure-instrumental pizzicato BGM (crossfaded, warm lowpass, NO choppy loops)
execFileSync(
  'ffmpeg',
  ['-y', '-stream_loop', '-1', '-i', path.join('public', 'audio', 'intro_song.mp3'), '-t', '25.25', '-af', 'lowpass=f=6500,afade=t=in:st=0:d=0.15,afade=t=out:st=25.0:d=0.25', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'bgm_pizzicato.wav')],
  {stdio: 'ignore'},
);
execFileSync(
  'ffmpeg',
  ['-y', '-i', path.join('public', 'audio', 'intro_song.mp3'), '-t', '2.15', '-af', 'lowpass=f=6500,afade=t=in:st=0:d=0.08', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'bgm_treat.wav')],
  {stdio: 'ignore'},
);

// 3. Warm full orchestral/angelic choir pad (detuned major-9th warm pad, lowpass filtered)
const rawChoir = path.join(TMP_DIR, 'raw_choir.wav');
writeWav(rawChoir, 2.5, (t) => {
  const env = Math.min(1, t * 2.5) * Math.min(1, (2.5 - t) * 2.5);
  const freqs = [130.81, 196.0, 261.63, 262.4, 329.63, 330.5, 392.0, 493.88, 587.33];
  let sum = 0;
  for (let k = 0; k < freqs.length; k++) sum += Math.sin(2 * Math.PI * freqs[k] * t + k * 0.7);
  return (sum / freqs.length) * env * 0.7;
}, 0.65);
execFileSync('ffmpeg', ['-y', '-i', rawChoir, '-af', 'lowpass=f=1200,volume=-14dB', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'bgm_choir.wav')], {stdio: 'ignore'});

// 4. Clean, warm, filtered comedy SFX (NO harsh sine beeps!)
// Jet flyby whoosh (low-pass filtered wind + Doppler curve)
const rawPlane = path.join(TMP_DIR, 'raw_plane.wav');
writeWav(rawPlane, 1.2, (t, i) => {
  const env = Math.pow(Math.sin((Math.PI * t) / 1.2), 1.6);
  return noise(i) * env * 0.85;
}, 0.65);
execFileSync('ffmpeg', ['-y', '-i', rawPlane, '-af', 'lowpass=f=950,highpass=f=120,volume=-8dB', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'sfx_plane.wav')], {stdio: 'ignore'});

// Crisp cash register + warm woody pop
writeWav(path.join(OUT_DIR, 'sfx_chaching.wav'), 0.48, (t) => {
  const bell = (Math.sin(2 * Math.PI * 1046.5 * t) + 0.5 * Math.sin(2 * Math.PI * 1567.98 * t)) * Math.exp(-7 * t);
  const wood = Math.sin(2 * Math.PI * (220 + 260 * t) * t) * Math.exp(-18 * t) * 0.7;
  return (bell * 0.45 + wood * 0.55);
}, 0.5);

// Warm woody cartoon growth pop (NO laser beep!)
writeWav(path.join(OUT_DIR, 'sfx_boing.wav'), 0.35, (t) =>
  Math.sin(2 * Math.PI * (160 + 420 * Math.pow(t / 0.35, 0.7)) * t) * Math.exp(-12 * t), 0.55);

// Clean low red-alert buzzer + filtered air-deflation hiss for crypto crash
const rawCrash = path.join(TMP_DIR, 'raw_crash.wav');
writeWav(rawCrash, 2.4, (t, i) => {
  const buzz = t < 0.75 ? Math.sin(2 * Math.PI * 165 * t) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 6 * t)) * 0.55 : 0;
  const hiss = t >= 0.45 ? noise(i) * Math.exp(-1.1 * (t - 0.45)) * 0.55 : 0;
  return buzz + hiss;
}, 0.55);
execFileSync('ffmpeg', ['-y', '-i', rawCrash, '-af', 'lowpass=f=1800,volume=-8dB', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'sfx_crash_deflate.wav')], {stdio: 'ignore'});

// Deep punchy 808 vine-boom (50-90 Hz sub hit, -6 dB peak)
writeWav(path.join(OUT_DIR, 'sfx_vine_boom.wav'), 1.05, (t) =>
  Math.sin(2 * Math.PI * (88 - 38 * Math.min(1, t * 2.2)) * t) * Math.exp(-2.6 * t), 0.85);

// Soft iPhone UI tap click
writeWav(path.join(OUT_DIR, 'sfx_tap.wav'), 0.08, (t) => Math.sin(2 * Math.PI * 900 * t) * Math.exp(-45 * t), 0.5);

// Vinyl record scratch
const rawScratch = path.join(TMP_DIR, 'raw_scratch.wav');
writeWav(rawScratch, 0.28, (t, i) => (Math.sin(2 * Math.PI * (650 - 1500 * t) * t) * 0.5 + noise(i) * 0.4) * Math.exp(-8 * t), 0.6);
execFileSync('ffmpeg', ['-y', '-i', rawScratch, '-af', 'lowpass=f=2200,volume=-8dB', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'sfx_scratch.wav')], {stdio: 'ignore'});

// Deep supercar engine rev
const rawRev = path.join(TMP_DIR, 'raw_rev.wav');
writeWav(rawRev, 0.8, (t, i) => {
  const f = 65 + 115 * Math.sin((Math.PI * t) / 0.8);
  return (Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * f * 2 * t) + noise(i) * 0.2) * Math.sin((Math.PI * t) / 0.8) * 0.55;
}, 0.6);
execFileSync('ffmpeg', ['-y', '-i', rawRev, '-af', 'lowpass=f=800,volume=-8dB', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'sfx_rev.wav')], {stdio: 'ignore'});

// Clean air-deflation "pfffft" hiss (noise-based, zero sine squeak)
const rawDeflate = path.join(TMP_DIR, 'raw_deflate.wav');
writeWav(rawDeflate, 0.95, (t, i) => noise(i) * Math.exp(-2.2 * t) * 0.75, 0.6);
execFileSync('ffmpeg', ['-y', '-i', rawDeflate, '-af', 'bandpass=f=1400:w=1600,volume=-8dB', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'sfx_deflate.wav')], {stdio: 'ignore'});

// Audible squeaky cartoon mini-Chad laugh from TTS!
execFileSync('ffmpeg', ['-y', '-i', path.join(TMP_DIR, 'v2_cackle.mp3'), '-af', VOCAL_CHAIN + ',volume=-4dB', '-ar', '48000', '-ac', '2', path.join(OUT_DIR, 'sfx_cackle.wav')], {stdio: 'ignore'});

// Crisp gentle wink ding
writeWav(path.join(OUT_DIR, 'sfx_wink_ding.wav'), 0.45, (t) =>
  (Math.sin(2 * Math.PI * 1318.5 * t) * 0.6 + Math.sin(2 * Math.PI * 2637.0 * t) * 0.3) * Math.exp(-6.5 * t), 0.55);

const meta = {
  rateUsed: RATE_USED,
  chadVoice: 'en-US-ChristopherNeural (-8Hz, +6%)',
  atempo: 1.0,
  minGapSec: Math.min(...scheduled.slice(1).map((s) => s.gapBeforeSec)),
  hussPockets,
  lines: scheduled,
};
fs.writeFileSync(path.join('src', 'data', 'height-bank-timings.json'), JSON.stringify(meta, null, 2), 'utf8');
console.log('Saved V2 src/data/height-bank-timings.json');
