import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {AI_MONEY_DOC_MANIFEST} from './YapayZekaParaKazanmaDocV26';
import {
  AnimatedRpmBarsV26,
  BentoFeatureCardV26,
  DocCinemaBackdropV26,
  Floating3DPhoneShowcaseV26,
  GiveawayGoldenTicketV26,
} from '../components/DocMotionGraphicsV26';
import {ChannelGrowthOverlayV26} from '../components/ChannelGrowthOverlayV26';
import {YT_SHORTS_SAFE_ZONES} from '../config/channelProfilesV26';
import {ViralCaptionsV23, type CaptionLineV23} from '../vfx/ViralCaptionsV23';

interface FunnelShortProps {
  shortIndex: 0 | 1 | 2;
}

/**
 * Native Vertical 9:16 (1080x1920 @ 30fps) Viral Funnel Shorts Cut Directly from the 9-Min Documentary!
 * - Uses our audited `@Bad0menlarry` `YT_SHORTS_SAFE_ZONES` (`hudTop: 148`, `captionBottom: 345`, `subCtaBottom: 485`)!
 * - Zero horizontal cropping ugliness — bespoke vertical motion-graphics layout + live 3D phone showcase + bold `geloHighlight` captions!
 */
const DocFunnelShortBaseV26: React.FC<FunnelShortProps> = ({shortIndex}) => {
  const frame = useCurrentFrame();
  const sh = AI_MONEY_DOC_MANIFEST.shorts[shortIndex];
  const ch = AI_MONEY_DOC_MANIFEST.chapters.find((c) => c.id === sh.chapterId)!;

  // Remap chapter beats into local 0-based frames for this Short slice!
  const captionLines: CaptionLineV23[] = useMemo(() => {
    const out: CaptionLineV23[] = [];
    for (const b of ch.beats) {
      if (b.endFrame <= sh.sourceStartFrame || b.startFrame >= sh.sourceEndFrame) continue;
      const sf = Math.max(0, b.startFrame - sh.sourceStartFrame);
      const ef = Math.max(sf + 10, Math.min(sh.sourceEndFrame, b.endFrame) - sh.sourceStartFrame);
      out.push({
        id: `${sh.id}_b${b.index}`,
        text: b.cap,
        startFrame: sf,
        endFrame: ef,
        words: b.words
          .filter((w) => w.endFrame > sh.sourceStartFrame && w.startFrame < sh.sourceEndFrame)
          .map((w) => ({
            word: w.word,
            startFrame: Math.max(0, w.startFrame - sh.sourceStartFrame),
            endFrame: Math.max(2, Math.min(sh.sourceEndFrame, w.endFrame) - sh.sourceStartFrame),
          })),
      });
    }
    return out;
  }, [ch, sh]);

  const halfF = Math.round(sh.durationFrames * 0.45);
  const accent = sh.hudAccent;

  return (
    <AbsoluteFill style={{backgroundColor: '#050812'}}>
      <DocCinemaBackdropV26 accent={accent} secondary={shortIndex === 2 ? '#f97316' : '#38bdf8'} />

      {/* Center Vertical Content Stage (safely inside YT Shorts safe zone: top 265 .. bottom 540!) */}
      <div
        style={{
          position: 'absolute',
          top: 268,
          left: 44,
          right: 44,
          bottom: 515,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 24,
        }}
      >
        {/* SHORT 01: 224K 3D Proof -> FREE REMOTION 3D PACKAGE GIVEAWAY! */}
        {shortIndex === 0 && (
          frame < halfF ? (
            <>
              <div
                style={{
                  fontFamily: '"Impact", "Arial Black", sans-serif',
                  fontSize: 64,
                  lineHeight: 1.04,
                  textAlign: 'center',
                  color: '#f8fafc',
                }}
              >
                YÜZ GÖSTERMEDEN <span style={{color: '#facc15'}}>3D AI GELİRİ!</span>
              </div>
              <div style={{display: 'flex', gap: 26, justifyContent: 'center'}}>
                <Floating3DPhoneShowcaseV26
                  clipFile="clips/ai_money_doc/clip_hallederiz.mp4"
                  badgeTop="ENGINE V26"
                  badgeBottom="BU KASABADA 3D"
                  accent="#facc15"
                  tiltDeg={-6}
                  width={380}
                  height={675}
                  enterFrame={0}
                />
                <Floating3DPhoneShowcaseV26
                  clipFile="clips/ai_money_doc/clip_fb_transfer.mp4"
                  badgeTop="224K HİT!"
                  badgeBottom="3D FUTBOL"
                  accent="#38bdf8"
                  tiltDeg={6}
                  width={380}
                  height={675}
                  enterFrame={8}
                />
              </div>
            </>
          ) : (
            <GiveawayGoldenTicketV26 enterFrame={halfF} showSecretCode compact />
          )
        )}

        {/* SHORT 02: TR vs ABD 10x DOLLAR RPM SHOCK! */}
        {shortIndex === 1 && (
          <>
            <div
              style={{
                fontFamily: '"Impact", "Arial Black", sans-serif',
                fontSize: 62,
                lineHeight: 1.04,
                textAlign: 'center',
                color: '#f8fafc',
              }}
            >
              AYNI VİDEOYA <span style={{color: '#4ade80'}}>10 KAT FAZLA DOLAR!</span>
            </div>
            <AnimatedRpmBarsV26
              title="1.000 İZLENME GELİRİ (2026 RPM)"
              enterFrame={4}
              compact
              bars={[
                {label: 'Türkiye Uzun Video', valueText: '$0.50 – $1.50', pct: 26, color: '#38bdf8'},
                {label: 'ABD / İngilizce 3D AI', valueText: '$4.00 – $12.00', pct: 76, color: '#4ade80'},
                {label: 'ABD Finans & AI Araçları', valueText: '$10 – $25+ RPM', pct: 100, color: '#facc15'},
              ]}
            />
            <div style={{display: 'flex', gap: 22, width: '100%'}}>
              <div
                style={{
                  flex: 1,
                  background: 'rgba(15,23,42,0.9)',
                  border: '3px solid #38bdf8',
                  borderRadius: 20,
                  padding: '18px 20px',
                  textAlign: 'center',
                }}
              >
                <div style={{fontSize: 22, fontWeight: 800, color: '#cbd5e1', fontFamily: '"Segoe UI", sans-serif'}}>
                  1M TÜRKÇE
                </div>
                <div style={{fontSize: 48, fontWeight: 900, color: '#38bdf8', fontFamily: '"Impact", sans-serif'}}>
                  ~$1.000
                </div>
              </div>
              <div
                style={{
                  flex: 1,
                  background: 'rgba(15,23,42,0.9)',
                  border: '3px solid #4ade80',
                  borderRadius: 20,
                  padding: '18px 20px',
                  textAlign: 'center',
                }}
              >
                <div style={{fontSize: 22, fontWeight: 800, color: '#cbd5e1', fontFamily: '"Segoe UI", sans-serif'}}>
                  1M İNGİLİZCE (ABD)
                </div>
                <div style={{fontSize: 48, fontWeight: 900, color: '#4ade80', fontFamily: '"Impact", sans-serif'}}>
                  ~$10.000+
                </div>
              </div>
            </div>
          </>
        )}

        {/* SHORT 03: YOUTUBE 2026 AI POLICY — %80 REJECTION TRAP! */}
        {shortIndex === 2 && (
          <>
            <div
              style={{
                fontFamily: '"Impact", "Arial Black", sans-serif',
                fontSize: 60,
                lineHeight: 1.05,
                textAlign: 'center',
                color: '#f8fafc',
              }}
            >
              YOUTUBE 2026 KURALI: <span style={{color: '#ef4444'}}>%80 RET TUZAĞI!</span>
            </div>
            <BentoFeatureCardV26
              badge="INAUTHENTIC CONTENT"
              title="PARA KAZANMAYI KAPATAN 3 HATA"
              bigMetric="RET!"
              accent="#ef4444"
              enterFrame={10}
              points={[
                '1. Otomatik slayt / hazır stok şablonları ("AI Slop").',
                '2. Köşesinde Dreamina / araç filigranı kalan klipler.',
                '3. Kopyala-yapıştır metin + duygusuz monoton robot ses.',
              ]}
            />
            <BentoFeatureCardV26
              badge="%100 ONAY SIRRI"
              title="AI YASAK DEĞİL! ŞEFFAF ETİKET + ÖZGÜN 3D"
              bigMetric="ONAY!"
              accent="#22c55e"
              enterFrame={halfF}
              points={[
                'AI şeffaflık etiketi izlenmeni DÜŞÜRMEZ — özgün 3D Remotion kurgusuyla %100 onay al!',
              ]}
            />
          </>
        )}
      </div>

      {/* Audited @Bad0menlarry YouTube Shorts Safe-Zone Overlay + Funnel CTA to 9-Min Long Video! */}
      <ChannelGrowthOverlayV26
        channel="Bad0menlarry"
        totalFrames={sh.durationFrames}
        hudLabel={sh.hudLabel}
        hudValue={sh.hudValue}
        hudAccent={sh.hudAccent}
        hudPulse
        endCtaHeadline={sh.ctaText}
        endCtaSubline="ABONE OL • ÜCRETSİZ REMOTION ÇEKİLİŞİ!"
        endCtaSeconds={5.0}
      />

      {/* Crisp Bold ALL-CAPS Highlighted Viral Captions Safely Above YT Title Bar */}
      <ViralCaptionsV23
        lines={captionLines}
        stylePreset="geloHighlight"
        bottomPx={YT_SHORTS_SAFE_ZONES.captionBottomPx}
      />

      {/* Audio: Exact Cut Puck Voice + Documentary BGM + Punch SFX */}
      <Audio src={staticFile(sh.voFile)} volume={1.0} />
      <Audio src={staticFile(AI_MONEY_DOC_MANIFEST.bgmFile)} loop volume={0.16} />
      <Sequence from={0} durationInFrames={16}>
        <Audio src={staticFile('audio/ai_money_doc_v26/sfx_whoosh.wav')} volume={0.24} />
      </Sequence>
      <Sequence from={halfF} durationInFrames={32}>
        <Audio
          src={staticFile(
            shortIndex === 2 ? 'audio/ai_money_doc_v26/sfx_alert.wav' : 'audio/ai_money_doc_v26/sfx_chime.wav',
          )}
          volume={0.28}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

export const DOC_SHORT_01_DURATION = AI_MONEY_DOC_MANIFEST.shorts[0].durationFrames;
export const DOC_SHORT_02_DURATION = AI_MONEY_DOC_MANIFEST.shorts[1].durationFrames;
export const DOC_SHORT_03_DURATION = AI_MONEY_DOC_MANIFEST.shorts[2].durationFrames;
export const DOC_SHORTS_FPS = AI_MONEY_DOC_MANIFEST.fps;

export const DocFunnelShort01V26: React.FC = () => <DocFunnelShortBaseV26 shortIndex={0} />;
export const DocFunnelShort02V26: React.FC = () => <DocFunnelShortBaseV26 shortIndex={1} />;
export const DocFunnelShort03V26: React.FC = () => <DocFunnelShortBaseV26 shortIndex={2} />;
