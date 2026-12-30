export type SFXId =
  | 'vineBoom'
  | 'bassDrop'
  | 'boing'
  | 'chaChing'
  | 'recordScratch'
  | 'airplaneWhoosh'
  | 'laughDeep'
  | 'cackle'
  | 'winkDing'
  | 'crashDeflate'
  | 'deflate'
  | 'keys'
  | 'rev'
  | 'slurp'
  | 'squeak'
  | 'tap'
  | 'blockSwat'
  | 'rimSlam'
  | 'dribbleBounce'
  | 'huss'
  // Engine V11 Viral Meme SFX Pack (15 clean peak-limited WAVs)
  | 'v11VineBoom'
  | 'v11MetalPipe'
  | 'v11Boowomp'
  | 'v11RizzChord'
  | 'v11AuraGain'
  | 'v11AuraLoss'
  | 'v11EmergencyKlaxon'
  | 'v11GtaWasted'
  | 'v11CartoonBonk'
  | 'v11GoofyBongo'
  | 'v11RecordScratch'
  | 'v11WindowsError'
  | 'v11DramaticRiser'
  | 'v11AnimeFlash'
  | 'v11CrowdGasp'
  // Official Channel Signature "ISSSSSSS!" Sound Pack
  | 'issSingle'
  | 'issHype'
  | 'issDouble'
  | 'issTriple'
  | 'issTripleHype';

export type BGMId = 'pizzicato' | 'choir' | 'treat' | 'yaomingBeat' | 'evilJerk';

export const SFX_FILES: Record<SFXId, {src: string; defaultVolume: number}> = {
  vineBoom: {src: 'audio/height_bank/sfx_vine_boom.wav', defaultVolume: 0.9},
  bassDrop: {src: 'audio/bass_drop.wav', defaultVolume: 0.85},
  boing: {src: 'audio/height_bank/sfx_boing.wav', defaultVolume: 0.78},
  chaChing: {src: 'audio/height_bank/sfx_chaching.wav', defaultVolume: 0.8},
  recordScratch: {src: 'audio/height_bank/sfx_scratch.wav', defaultVolume: 0.82},
  airplaneWhoosh: {src: 'audio/height_bank/sfx_plane.wav', defaultVolume: 0.75},
  laughDeep: {src: 'audio/height_bank/sfx_laugh_deep.wav', defaultVolume: 0.82},
  cackle: {src: 'audio/height_bank/sfx_cackle.wav', defaultVolume: 0.72},
  winkDing: {src: 'audio/height_bank/sfx_wink_ding.wav', defaultVolume: 0.8},
  crashDeflate: {src: 'audio/height_bank/sfx_crash_deflate.wav', defaultVolume: 0.82},
  deflate: {src: 'audio/height_bank/sfx_deflate.wav', defaultVolume: 0.8},
  keys: {src: 'audio/height_bank/sfx_keys.wav', defaultVolume: 0.72},
  rev: {src: 'audio/height_bank/sfx_rev.wav', defaultVolume: 0.82},
  slurp: {src: 'audio/height_bank/sfx_slurp.wav', defaultVolume: 0.75},
  squeak: {src: 'audio/height_bank/sfx_squeak.wav', defaultVolume: 0.72},
  tap: {src: 'audio/height_bank/sfx_tap.wav', defaultVolume: 0.78},
  blockSwat: {src: 'audio/block_swat.wav', defaultVolume: 0.82},
  rimSlam: {src: 'audio/rim_slam.wav', defaultVolume: 0.85},
  dribbleBounce: {src: 'audio/dribble_bounce.wav', defaultVolume: 0.75},
  huss: {src: 'audio/height_bank/huss_085.wav', defaultVolume: 0.72},
  // Engine V11 Viral Meme SFX Pack
  v11VineBoom: {src: 'audio/memes_v11/vine_boom_heavy.wav', defaultVolume: 0.82},
  v11MetalPipe: {src: 'audio/memes_v11/metal_pipe_drop.wav', defaultVolume: 0.72},
  v11Boowomp: {src: 'audio/memes_v11/boowomp_sad.wav', defaultVolume: 0.78},
  v11RizzChord: {src: 'audio/memes_v11/rizz_chord.wav', defaultVolume: 0.75},
  v11AuraGain: {src: 'audio/memes_v11/aura_gain_chime.wav', defaultVolume: 0.78},
  v11AuraLoss: {src: 'audio/memes_v11/aura_loss_crash.wav', defaultVolume: 0.8},
  v11EmergencyKlaxon: {src: 'audio/memes_v11/emergency_klaxon.wav', defaultVolume: 0.72},
  v11GtaWasted: {src: 'audio/memes_v11/gta_wasted_boom.wav', defaultVolume: 0.84},
  v11CartoonBonk: {src: 'audio/memes_v11/cartoon_bonk.wav', defaultVolume: 0.78},
  v11GoofyBongo: {src: 'audio/memes_v11/goofy_run_bongo.wav', defaultVolume: 0.76},
  v11RecordScratch: {src: 'audio/memes_v11/record_scratch_clean.wav', defaultVolume: 0.78},
  v11WindowsError: {src: 'audio/memes_v11/windows_error_pop.wav', defaultVolume: 0.75},
  v11DramaticRiser: {src: 'audio/memes_v11/dramatic_riser_whoosh.wav', defaultVolume: 0.74},
  v11AnimeFlash: {src: 'audio/memes_v11/anime_flash_zing.wav', defaultVolume: 0.75},
  v11CrowdGasp: {src: 'audio/memes_v11/crowd_gasp_murmur.wav', defaultVolume: 0.74},
  // Official Channel Signature "ISSSSSSS!" Sound Pack
  issSingle: {src: 'audio/iss_samples/iss_pro_1_sesli.wav', defaultVolume: 0.88},
  issHype: {src: 'audio/iss_samples/iss_pro_2_huss_enerjili.wav', defaultVolume: 0.9},
  issDouble: {src: 'audio/iss_samples/iss_pro_3_ikili_yilan.wav', defaultVolume: 0.9},
  issTriple: {src: 'audio/iss_samples/iss_2_uclu_klasik.wav', defaultVolume: 0.92},
  issTripleHype: {src: 'audio/iss_samples/iss_3_uclu_meme_hype.wav', defaultVolume: 0.92},
};

export const BGM_FILES: Record<BGMId, string> = {
  pizzicato: 'audio/height_bank/bgm_pizzicato.wav',
  choir: 'audio/height_bank/bgm_choir.wav',
  treat: 'audio/height_bank/bgm_treat.wav',
  yaomingBeat: 'audio/yaoming_beat.mp3',
  evilJerk: 'audio/evil_jerk_continuous.mp3',
};

export function sfxCue(id: SFXId, startFrame: number, volume?: number) {
  const entry = SFX_FILES[id];
  return {
    src: entry.src,
    startFrame,
    volume: volume ?? entry.defaultVolume,
  };
}
