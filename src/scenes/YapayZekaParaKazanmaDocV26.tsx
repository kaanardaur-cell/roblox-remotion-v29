import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import manifestJson from '../../public/audio/ai_money_doc_v26/manifest.json';
import {
  AnimatedRpmBarsV26,
  BentoFeatureCardV26,
  DocChapterProgressBarV26,
  DocCinemaBackdropV26,
  DocSubtitleBarV26,
  Floating3DPhoneShowcaseV26,
  GiveawayGoldenTicketV26,
  RemotionCodeTerminalV26,
  RetentionCurveGraphV26,
} from '../components/DocMotionGraphicsV26';

interface DocBeat {
  index: number;
  cap: string;
  tts: string;
  startFrame: number;
  endFrame: number;
  words: Array<{word: string; startFrame: number; endFrame: number}>;
}

interface DocChapter {
  id: string;
  title: string;
  startFrame: number;
  endFrame: number;
  durationSeconds: number;
  beats: DocBeat[];
}

interface DocManifest {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  voFile: string;
  bgmFile: string;
  chapters: DocChapter[];
  shorts: Array<{
    id: string;
    title: string;
    chapterId: string;
    sourceStartFrame: number;
    sourceEndFrame: number;
    durationFrames: number;
    hudLabel: string;
    hudValue: string;
    hudAccent: string;
    ctaText: string;
    voFile: string;
  }>;
}

export const AI_MONEY_DOC_MANIFEST = manifestJson as DocManifest;
export const AI_MONEY_DOC_V26_FPS = AI_MONEY_DOC_MANIFEST.fps;
export const AI_MONEY_DOC_V26_DURATION = AI_MONEY_DOC_MANIFEST.totalFrames;

const CHAPTER_ACCENTS = [
  '#facc15', // Ch01: Gold Giveaway
  '#22c55e', // Ch02: Emerald Dollar RPM
  '#38bdf8', // Ch03: Electric Cyan In This Town
  '#f97316', // Ch04: Blaze Orange 3D What-If & Football
  '#a855f7', // Ch05: Royal Purple High-RPM Niches
  '#ef4444', // Ch06: Crimson YouTube 2026 Policy Warning
  '#06b6d4', // Ch07: Cyan Remotion Code Factory
  '#4ade80', // Ch08: Neon Green 3,000-Sub Growth Curve
  '#facc15', // Ch09: Gold Extra Income & Secret Code
];

const ChapterTransitionWrapper: React.FC<{
  startFrame: number;
  children: React.ReactNode;
}> = ({startFrame, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: {damping: 16, stiffness: 170},
    from: 0,
    to: 1,
  });
  const op = interpolate(enter, [0, 1], [0, 1]);
  const ty = interpolate(enter, [0, 1], [28, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 108,
        left: 56,
        right: 56,
        bottom: 132,
        opacity: op,
        transform: `translateY(${ty}px)`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      {children}
    </div>
  );
};

// ==================== MAIN 9.5-MINUTE 16:9 DOCUMENTARY ====================
export const YapayZekaParaKazanmaDocV26: React.FC = () => {
  const frame = useCurrentFrame();
  const chapters = AI_MONEY_DOC_MANIFEST.chapters;

  // Locate active chapter & active beat
  let activeChIdx = 0;
  for (let i = 0; i < chapters.length; i++) {
    if (frame >= chapters[i].startFrame - 12) {
      activeChIdx = i;
    }
  }
  const activeCh = chapters[activeChIdx] ?? chapters[0];
  const accent = CHAPTER_ACCENTS[activeChIdx] ?? '#facc15';

  let activeBeatText = '';
  let activeBeatIdx = 0;
  for (const b of activeCh.beats) {
    if (frame >= b.startFrame && frame <= b.endFrame + 10) {
      activeBeatText = b.cap;
      activeBeatIdx = b.index;
      break;
    }
  }

  // Animated ticking dollar counter for Chapter 1 & Chapter 2
  const ch1 = chapters[0];
  const ch2 = chapters[1];
  const ch3 = chapters[2];
  const ch4 = chapters[3];
  const ch5 = chapters[4];
  const ch6 = chapters[5];
  const ch7 = chapters[6];
  const ch8 = chapters[7];
  const ch9 = chapters[8];

  const ch1MoneyCount = Math.round(
    interpolate(frame, [ch1.startFrame, ch1.startFrame + 95], [0, 10000], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  // Key SFX trigger frames across all 9 chapters
  const whooshFrames = useMemo(
    () => chapters.slice(1).map((c) => Math.max(0, c.startFrame - 10)),
    [chapters],
  );
  const chimeFrames = useMemo(
    () => [
      ch1.beats[2].startFrame, // Giveaway ticket pop!
      ch2.beats[3].startFrame, // ABD $4-$25 RPM pop!
      ch5.beats[3].startFrame, // High RPM king!
      ch9.beats[3].startFrame, // Final giveaway secret code!
    ],
    [ch1, ch2, ch5, ch9],
  );
  const alertFrames = useMemo(
    () => [ch6.beats[0].startFrame, ch6.beats[3].startFrame],
    [ch6],
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#050812'}}>
      <DocCinemaBackdropV26 accent={accent} secondary={activeChIdx % 2 === 0 ? '#38bdf8' : '#a855f7'} />
      <DocChapterProgressBarV26 chapters={chapters} activeIndex={activeChIdx} accent={accent} />

      {/* ==================== CHAPTER 1: HOOK, PROOF & BIG REMOTION GIVEAWAY ==================== */}
      {activeChIdx === 0 && (
        <ChapterTransitionWrapper startFrame={ch1.startFrame}>
          {activeBeatIdx < 2 ? (
            <div style={{display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 46, alignItems: 'center'}}>
              <div style={{display: 'flex', flexDirection: 'column', gap: 22}}>
                <span
                  style={{
                    alignSelf: 'flex-start',
                    background: 'rgba(250,204,21,0.18)',
                    border: '2px solid #facc15',
                    color: '#facc15',
                    fontFamily: '"Segoe UI", sans-serif',
                    fontSize: 22,
                    fontWeight: 900,
                    padding: '8px 20px',
                    borderRadius: 999,
                    letterSpacing: 1.4,
                  }}
                >
                  2026 YAPAY ZEKA YOUTUBE REHBERİ
                </span>
                <div
                  style={{
                    fontFamily: '"Impact", "Arial Black", sans-serif',
                    fontSize: 78,
                    lineHeight: 1.02,
                    color: '#f8fafc',
                    letterSpacing: 1.2,
                  }}
                >
                  YAPAY ZEKA VİDEOLARINDAN{' '}
                  <span style={{color: '#facc15'}}>NASIL PARA KAZANILIR?</span>
                </div>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16}}>
                  {[
                    {k: 'POTANSİYEL / 1M', v: `$${ch1MoneyCount.toLocaleString('en-US')}+`, c: '#4ade80'},
                    {k: 'KANAL KANITI', v: '224K SHORTS', c: '#38bdf8'},
                    {k: 'YÜZ GÖSTERME', v: '%0 GEREKLİ', c: '#facc15'},
                  ].map((s) => (
                    <div
                      key={s.k}
                      style={{
                        background: 'rgba(15,23,42,0.88)',
                        border: `2px solid ${s.c}66`,
                        borderRadius: 18,
                        padding: '16px 18px',
                      }}
                    >
                      <div style={{fontSize: 16, fontWeight: 800, color: '#94a3b8', fontFamily: '"Segoe UI", sans-serif'}}>
                        {s.k}
                      </div>
                      <div style={{fontSize: 34, fontWeight: 900, color: s.c, fontFamily: '"Impact", sans-serif'}}>
                        {s.v}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Real 3D Remotion Demo Phones Live Playing! */}
              <div style={{display: 'flex', justifyContent: 'center', gap: 28, alignItems: 'center'}}>
                <Floating3DPhoneShowcaseV26
                  clipFile="clips/ai_money_doc/clip_hallederiz.mp4"
                  badgeTop="3D ENGINE V26"
                  badgeBottom="BU KASABADA • 60 FPS"
                  accent="#facc15"
                  tiltDeg={-8}
                  width={310}
                  height={552}
                  enterFrame={ch1.startFrame}
                />
                <Floating3DPhoneShowcaseV26
                  clipFile="clips/ai_money_doc/clip_fb_transfer.mp4"
                  badgeTop="224K FORMAT"
                  badgeBottom="3D FUTBOL SENARYOSU"
                  accent="#38bdf8"
                  tiltDeg={8}
                  width={310}
                  height={552}
                  enterFrame={ch1.startFrame + 16}
                />
              </div>
            </div>
          ) : (
            <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 48}}>
              <GiveawayGoldenTicketV26 enterFrame={ch1.beats[2].startFrame} showSecretCode={false} />
              <Floating3DPhoneShowcaseV26
                clipFile="clips/ai_money_doc/clip_hallederiz.mp4"
                badgeTop="HEDİYE PAKET"
                badgeBottom="REMOTION 3D ÇIKTISI"
                accent="#facc15"
                tiltDeg={6}
                width={320}
                height={570}
                enterFrame={ch1.beats[2].startFrame + 8}
              />
            </div>
          )}
        </ChapterTransitionWrapper>
      )}

      {/* ==================== CHAPTER 2: REAL 2026 RPM MATH (TR vs ABD & SHORTS vs LONG) ==================== */}
      {activeChIdx === 1 && (
        <ChapterTransitionWrapper startFrame={ch2.startFrame}>
          <div style={{display: 'grid', gridTemplateColumns: '1.25fr 0.75fr', gap: 40, alignItems: 'center'}}>
            <AnimatedRpmBarsV26
              title="1.000 İZLENME BAŞINA NET GELİR (RPM • 2026)"
              enterFrame={ch2.startFrame + 15}
              bars={[
                {
                  label: 'YouTube Shorts (Hızlı Abone Motoru)',
                  valueText: '$0.05 – $0.15',
                  pct: 12,
                  color: '#94a3b8',
                  sub: '1M izlenme ≈ $50 – $150 (Asıl görevi bedava abone & trafik çekmek!)',
                },
                {
                  label: 'Türkiye Uzun Video (8+ Dakika)',
                  valueText: '$0.50 – $1.50',
                  pct: 28,
                  color: '#38bdf8',
                  sub: '1M izlenme ≈ $500 – $1.500 (Türkçe kitle + orta reklamlar)',
                },
                {
                  label: 'ABD / İngilizce Uzun Video (Eğlence / 3D)',
                  valueText: '$4.00 – $12.00',
                  pct: 74,
                  color: '#4ade80',
                  sub: '1M izlenme ≈ $4.000 – $12.000 (Türkiye’nin 8x – 10x katı!)',
                },
                {
                  label: 'ABD Finans & Yapay Zeka Araçları',
                  valueText: '$10.00 – $25.00+',
                  pct: 100,
                  color: '#facc15',
                  sub: '1M izlenme ≈ $10.000 – $25.000+ (En yüksek reklamveren bütçesi!)',
                },
              ]}
            />

            <div style={{display: 'flex', flexDirection: 'column', gap: 24}}>
              <BentoFeatureCardV26
                badge="ALTIN KURAL"
                title="İZLEYİCİNİN ÜLKESİ = GELİRİN"
                bigMetric="10x FARK"
                accent="#22c55e"
                enterFrame={ch2.beats[1].startFrame}
                points={[
                  'Türkiye’den açtığın İngilizce kanal ABD RPM’si ile dolar kazanır.',
                  'Shorts ile hızlı abone topla -> 8+ dakikalık uzun videoyla gerçek parayı kazan!',
                  'İlgili Video (Related Video) köprüsüyle Shorts izleyicisini uzun videona aktar.',
                ]}
              />
            </div>
          </div>
        </ChapterTransitionWrapper>
      )}

      {/* ==================== CHAPTER 3: FORMAT #1 — "IN THIS TOWN / BU KASABADA" ==================== */}
      {activeChIdx === 2 && (
        <ChapterTransitionWrapper startFrame={ch3.startFrame}>
          <div style={{display: 'grid', gridTemplateColumns: '0.92fr 1.08fr', gap: 42, alignItems: 'center'}}>
            <div style={{display: 'flex', justifyContent: 'center', gap: 26}}>
              <Floating3DPhoneShowcaseV26
                clipFile="clips/ai_money_doc/clip_gravity.mp4"
                badgeTop="GLOBAL • EN"
                badgeBottom="@townytinybabu"
                accent="#38bdf8"
                tiltDeg={-7}
                width={315}
                height={560}
                enterFrame={ch3.startFrame}
              />
              <Floating3DPhoneShowcaseV26
                clipFile="clips/ai_money_doc/clip_hallederiz.mp4"
                badgeTop="TÜRKÇE • TR"
                badgeBottom="@Bad0menlarry"
                accent="#facc15"
                tiltDeg={7}
                width={315}
                height={560}
                enterFrame={ch3.startFrame + 14}
              />
            </div>

            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20}}>
              <BentoFeatureCardV26
                badge="KURAL 01"
                title="0–2 SN ÖLÇEK ŞOKU"
                accent="#facc15"
                enterFrame={ch3.startFrame + 8}
                points={['Sessizde bile anında okunan dev 3D obje (4m çay bardağı, kırılan masa!).']}
              />
              <BentoFeatureCardV26
                badge="KURAL 02"
                title="SAKİN DEADPAN SES"
                accent="#38bdf8"
                enterFrame={ch3.startFrame + 20}
                points={['Bağıran robot değil; ölü-suratlı komik hikaye tonu izleyiciyi bağlar.']}
              />
              <BentoFeatureCardV26
                badge="KURAL 03"
                title="SİSTEM AÇIĞI (EXPLOIT)"
                accent="#a855f7"
                enterFrame={ch3.startFrame + 32}
                points={['Karakter kuralı hacklemeye çalışır -> izleyici yorumda tartışır!']}
              />
              <BentoFeatureCardV26
                badge="KURAL 04"
                title="TERS KÖŞE FİNAL"
                accent="#4ade80"
                enterFrame={ch3.startFrame + 44}
                points={['İlk saniyeyi ters yüz eden twist -> %120+ tekrar izlenme oranı!']}
              />
            </div>
          </div>
        </ChapterTransitionWrapper>
      )}

      {/* ==================== CHAPTER 4: FORMAT #2 & #3 — ZACK D. FILMS 3D & FOOTBALL ==================== */}
      {activeChIdx === 3 && (
        <ChapterTransitionWrapper startFrame={ch4.startFrame}>
          <div style={{display: 'grid', gridTemplateColumns: '1.08fr 0.92fr', gap: 42, alignItems: 'center'}}>
            <div style={{display: 'flex', flexDirection: 'column', gap: 24}}>
              <BentoFeatureCardV26
                badge="FORMAT #2 • ZACK D. FILMS TARZI"
                title="3D SİMÜLASYON & 'NE OLUR?' VİDEOLARI"
                bigMetric="$3 – $10 RPM"
                accent="#f97316"
                enterFrame={ch4.startFrame}
                points={[
                  'Merak döngüsü kilidi: İzleyici sonucu görmek için %75+ sonuna kadar izler.',
                  'Bilim, fizik, tarih veya tuhaf senaryoları 3D görselleştirmek globalde altın değerinde.',
                ]}
              />
              <BentoFeatureCardV26
                badge="FORMAT #3 • TÜRKİYE & AVRUPA ŞAMPİYONU"
                title="3D FUTBOL SENARYO & DERBİ KAOSLARI"
                bigMetric="224K KANIT"
                accent="#facc15"
                enterFrame={ch4.startFrame + 24}
                points={[
                  'Tek 35 saniyelik Türk Futbolu x Bu Kasabada Short’umuz 224.000 izlenme + 237 yorum aldı!',
                  'Forma dönüşümleri, stadyum kıyametleri ve transfer senaryoları taraftarları yorumlara kilitler.',
                ]}
              />
            </div>

            <div style={{display: 'flex', justifyContent: 'center', gap: 26}}>
              <Floating3DPhoneShowcaseV26
                clipFile="clips/ai_money_doc/clip_fb_champ.mp4"
                badgeTop="3D STADYUM"
                badgeBottom="FB ŞAMPİYON OLSA?"
                accent="#facc15"
                tiltDeg={-7}
                width={315}
                height={560}
                enterFrame={ch4.startFrame + 10}
              />
              <Floating3DPhoneShowcaseV26
                clipFile="clips/ai_money_doc/clip_manutd.mp4"
                badgeTop="GLOBAL FUTBOL"
                badgeBottom="MAN UTD RELEGATED?"
                accent="#f97316"
                tiltDeg={7}
                width={315}
                height={560}
                enterFrame={ch4.beats[2].startFrame}
              />
            </div>
          </div>
        </ChapterTransitionWrapper>
      )}

      {/* ==================== CHAPTER 5: FORMAT #4 & #5 — HIGH-RPM LEADERBOARD ==================== */}
      {activeChIdx === 4 && (
        <ChapterTransitionWrapper startFrame={ch5.startFrame}>
          <div style={{display: 'grid', gridTemplateColumns: '1.22fr 0.78fr', gap: 40, alignItems: 'center'}}>
            <AnimatedRpmBarsV26
              title="2026 EN ÇOK KAZANDIRAN 5 YÜZSÜZ AI NİŞİ (GLOBAL RPM)"
              enterFrame={ch5.startFrame + 10}
              bars={[
                {label: '1. Yapay Zeka Araçları, Yazılım & Finans', valueText: '$8 – $25+ RPM', pct: 100, color: '#facc15'},
                {label: '2. Karanlık Tarih & Gizem Belgeselleri', valueText: '$4 – $12 RPM', pct: 64, color: '#a855f7'},
                {label: '3. İnsan Psikolojisi & Beyin Anlatımları', valueText: '$4 – $11 RPM', pct: 58, color: '#38bdf8'},
                {label: '4. 3D Simülasyon / "Ne Olur?" (Zack D.)', valueText: '$3 – $10 RPM', pct: 52, color: '#f97316'},
                {label: '5. "In This Town" 3D Roblox Hikayeleri', valueText: '$3.50 – $9 RPM', pct: 48, color: '#4ade80'},
              ]}
            />
            <BentoFeatureCardV26
              badge="GELİR ÇARPANI"
              title="100K İZLENME = 1M İZLENME!"
              bigMetric="25–45 YAŞ"
              accent="#a855f7"
              enterFrame={ch5.startFrame + 24}
              points={[
                'Yetişkin izleyici kitlesi (25–45 yaş) bankalar ve yazılım markalarından 5x yüksek reklam teklifi alır.',
                'Hibrit plan: 3D hikayelerle abone patlat, rehber & belgesel uzun videolarla geliri zirveye taşı!',
              ]}
            />
          </div>
        </ChapterTransitionWrapper>
      )}

      {/* ==================== CHAPTER 6: YOUTUBE 2026 AI POLICY ("INAUTHENTIC CONTENT") ==================== */}
      {activeChIdx === 5 && (
        <ChapterTransitionWrapper startFrame={ch6.startFrame}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 26}}>
            <div style={{textAlign: 'center'}}>
              <span
                style={{
                  background: 'rgba(239,68,68,0.18)',
                  border: '2px solid #ef4444',
                  color: '#fca5a5',
                  fontFamily: '"Segoe UI", sans-serif',
                  fontSize: 21,
                  fontWeight: 900,
                  padding: '6px 20px',
                  borderRadius: 999,
                }}
              >
                YOUTUBE 2026 POLİTİKA GÜNCELLEMESİ • INAUTHENTIC CONTENT
              </span>
              <div
                style={{
                  marginTop: 12,
                  fontFamily: '"Impact", "Arial Black", sans-serif',
                  fontSize: 58,
                  color: '#f8fafc',
                  letterSpacing: 1.2,
                }}
              >
                AI YASAK DEĞİL — <span style={{color: '#ef4444'}}>TEMBEL KOPYA YASAK!</span>
              </div>
            </div>

            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 34}}>
              <BentoFeatureCardV26
                badge="REDDEDİLEN %80"
                title="PARA KAZANMA REDDİ SEBEPLERİ"
                bigMetric="RET!"
                accent="#ef4444"
                enterFrame={ch6.beats[1].startFrame}
                points={[
                  '1. Sıfır kurgulu otomatik slayt / stok video fabrikaları ("AI Slop").',
                  '2. Köşesinde Dreamina / CapCut filigranı kalan kopya videolar.',
                  '3. İnternetten kopyala-yapıştır metin + duygusuz tekdüze robot ses.',
                ]}
              />
              <BentoFeatureCardV26
                badge="%100 YPP ONAYLI"
                title="ONAY GARANTİLİ REMOTION FORMÜLÜ"
                bigMetric="ONAY!"
                accent="#22c55e"
                enterFrame={ch6.beats[2].startFrame}
                points={[
                  '1. Kendi özgün senaryon, ters köşe kurgun ve yerel mizah dokunuşun.',
                  '2. Kod tabanlı özel 3D sahneler, dinamik kameralar ve temiz ses tasarımı.',
                  '3. YouTube AI şeffaflık etiketini çekinmeden işaretle — izlenmeyi DÜŞÜRMEZ!',
                ]}
              />
            </div>
          </div>
        </ChapterTransitionWrapper>
      )}

      {/* ==================== CHAPTER 7: 5-STEP REMOTION + AI PRODUCTION PIPELINE ==================== */}
      {activeChIdx === 6 && (
        <ChapterTransitionWrapper startFrame={ch7.startFrame}>
          <div style={{display: 'grid', gridTemplateColumns: '1.22fr 0.78fr', gap: 40, alignItems: 'center'}}>
            <div style={{display: 'flex', flexDirection: 'column', gap: 22}}>
              <RemotionCodeTerminalV26 enterFrame={ch7.startFrame} />
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12}}>
                {[
                  {n: '01', t: 'Son 7 Gün Trend Analizi', c: '#38bdf8'},
                  {n: '02', t: 'İlk 3 Sn Patlamalı Hook', c: '#facc15'},
                  {n: '03', t: '-16 LUFS Doğal Ses + SFX', c: '#a855f7'},
                  {n: '04', t: 'Remotion 3D 60 FPS Render', c: '#4ade80'},
                  {n: '05', t: 'Kare-Kare Hata Denetimi', c: '#f97316'},
                ].map((st, i) => (
                  <div
                    key={st.n}
                    style={{
                      background: 'rgba(15,23,42,0.88)',
                      border: `2px solid ${st.c}88`,
                      borderRadius: 16,
                      padding: '14px 14px',
                      opacity: interpolate(frame, [ch7.startFrame + i * 18, ch7.startFrame + i * 18 + 12], [0, 1], {
                        extrapolateLeft: 'clamp',
                        extrapolateRight: 'clamp',
                      }),
                    }}
                  >
                    <div style={{fontFamily: '"Impact", sans-serif', fontSize: 30, color: st.c}}>{st.n}</div>
                    <div style={{fontFamily: '"Segoe UI", sans-serif', fontSize: 17, fontWeight: 800, color: '#f8fafc', marginTop: 4}}>
                      {st.t}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{display: 'flex', justifyContent: 'center'}}>
              <Floating3DPhoneShowcaseV26
                clipFile="clips/ai_money_doc/clip_fb_transfer.mp4"
                badgeTop="CANLI 3D KOD"
                badgeBottom="REMOTION + THREE.JS"
                accent="#06b6d4"
                tiltDeg={7}
                width={345}
                height={615}
                enterFrame={ch7.startFrame + 10}
              />
            </div>
          </div>
        </ChapterTransitionWrapper>
      )}

      {/* ==================== CHAPTER 8: BREAK 1.2K JAIL -> FASTEST 3,000 SUBSCRIBERS ==================== */}
      {activeChIdx === 7 && (
        <ChapterTransitionWrapper startFrame={ch8.startFrame}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 24}}>
            <RetentionCurveGraphV26 enterFrame={ch8.startFrame + 10} />
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18}}>
              <BentoFeatureCardV26
                badge="ADIM 1"
                title="TEK NİŞ KURALI"
                accent="#38bdf8"
                enterFrame={ch8.startFrame + 14}
                points={['Kanalına alakasız niş atma; algoritma test havuzunu bozma.']}
              />
              <BentoFeatureCardV26
                badge="ADIM 2"
                title="25–38 SN SÜRE"
                accent="#facc15"
                enterFrame={ch8.startFrame + 28}
                points={['3K aboneye kadar turbo Shorts = %100+ APV = 50K+ havuzu!']}
              />
              <BentoFeatureCardV26
                badge="ADIM 3"
                title="BÖLÜM 2 SERİSİ"
                accent="#4ade80"
                enterFrame={ch8.startFrame + 42}
                points={['Profili uyumlu yap + tutan videonun Bölüm 2’siyle aboneleri 6x katla!']}
              />
              <BentoFeatureCardV26
                badge="ADIM 4"
                title="UZUN VİDEO KÖPRÜSÜ"
                accent="#f97316"
                enterFrame={ch8.startFrame + 56}
                points={['Sabit yorum + İlgili Video linkiyle izleyiciyi 8+ dk videoya taşı!']}
              />
            </div>
          </div>
        </ChapterTransitionWrapper>
      )}

      {/* ==================== CHAPTER 9: EXTRA INCOME STREAMS & GIVEAWAY SECRET CODE ==================== */}
      {activeChIdx === 8 && (
        <ChapterTransitionWrapper startFrame={ch9.startFrame}>
          {activeBeatIdx < 3 ? (
            <div style={{display: 'flex', flexDirection: 'column', gap: 28}}>
              <div style={{textAlign: 'center', fontFamily: '"Impact", sans-serif', fontSize: 58, color: '#f8fafc'}}>
                ADSENSE SADECE <span style={{color: '#facc15'}}>%40</span> — İŞTE DİĞER <span style={{color: '#4ade80'}}>%60 GELİR!</span>
              </div>
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 26}}>
                <BentoFeatureCardV26
                  badge="GELİR #1"
                  title="ÇİFT KANAL (TR + ABD)"
                  bigMetric="2x KANAL"
                  accent="#38bdf8"
                  enterFrame={ch9.startFrame + 10}
                  points={[
                    'Aynı 3D sahneyi hem Türkçe hem İngilizce çıkar -> hem hızlı kitle hem dolar geliri!',
                  ]}
                />
                <BentoFeatureCardV26
                  badge="GELİR #2"
                  title="AFFILIATE & SPONSOR"
                  bigMetric="1K ABONE"
                  accent="#4ade80"
                  enterFrame={ch9.startFrame + 24}
                  points={[
                    'Yapay zeka araç linklerinden %20–%40 tekrarlayan dolar komisyonu kazan.',
                  ]}
                />
                <BentoFeatureCardV26
                  badge="GELİR #3"
                  title="DİJİTAL PAKET SATIŞI"
                  bigMetric="%100 KAR"
                  accent="#facc15"
                  enterFrame={ch9.startFrame + 38}
                  points={[
                    'Kendi Remotion sahnelerini, promptlarını veya şablonlarını dijital ürün olarak sat!',
                  ]}
                />
              </div>
            </div>
          ) : (
            <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 44}}>
              <GiveawayGoldenTicketV26 enterFrame={ch9.beats[3].startFrame} showSecretCode />
              <Floating3DPhoneShowcaseV26
                clipFile="clips/ai_money_doc/clip_gravity.mp4"
                badgeTop="REMOTION V26"
                badgeBottom="ŞİFRE: REMOTION"
                accent="#facc15"
                tiltDeg={6}
                width={320}
                height={570}
                enterFrame={ch9.beats[3].startFrame + 6}
              />
            </div>
          )}
        </ChapterTransitionWrapper>
      )}

      {/* Clean Documentary Lower-Third Captions */}
      <DocSubtitleBarV26 text={activeBeatText} accent={accent} />

      {/* ==================== MASTER AUDIO: 9.5-MIN CALM TURKISH PUCK + DOCUMENTARY BGM + SFX ==================== */}
      <Audio src={staticFile(AI_MONEY_DOC_MANIFEST.voFile)} volume={1.0} />
      <Audio src={staticFile(AI_MONEY_DOC_MANIFEST.bgmFile)} loop volume={0.13} />

      {whooshFrames.map((wf, idx) => (
        <Sequence key={`wh_${idx}`} from={wf} durationInFrames={16}>
          <Audio src={staticFile('audio/ai_money_doc_v26/sfx_whoosh.wav')} volume={0.22} />
        </Sequence>
      ))}
      {chimeFrames.map((cf, idx) => (
        <Sequence key={`ch_${idx}`} from={cf} durationInFrames={32}>
          <Audio src={staticFile('audio/ai_money_doc_v26/sfx_chime.wav')} volume={0.26} />
        </Sequence>
      ))}
      {alertFrames.map((af, idx) => (
        <Sequence key={`al_${idx}`} from={af} durationInFrames={30}>
          <Audio src={staticFile('audio/ai_money_doc_v26/sfx_alert.wav')} volume={0.28} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
