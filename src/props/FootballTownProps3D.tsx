import React, {useMemo} from 'react';
import * as THREE from 'three';

/**
 * Bone-locked 3D Sarı-Kırmızı Parçalı Forma (Galatasaray-inspired half-yellow / half-red jersey!)
 * Mounted cleanly onto `boneProps.chestFront` and `boneProps.back` so every townsperson visibly wears sarı-kırmızı!
 */
export const GsParcaliFront3D: React.FC<{number?: string}> = ({number = '10'}) => {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    // Classic vertical halves: vibrant Red left, bright Gold-Yellow right
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(256, 0, 256, 512);
    // Collar trim
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 512, 34);
    // Crest circle on chest
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.arc(365, 130, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.font = '900 38px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GS', 365, 132);
    // Chest sponsor bar ("VAR +1")
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(46, 235, 420, 96);
    ctx.fillStyle = '#fde047';
    ctx.font = '900 54px "Arial Black", sans-serif';
    ctx.fillText(`PENALTI #${number}`, 256, 285, 390);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [number]);

  return (
    <mesh position={[0, 0, 0.035]}>
      <planeGeometry args={[1.76, 1.88]} />
      <meshStandardMaterial map={tex} roughness={0.55} />
    </mesh>
  );
};

/**
 * Bone-locked 3D Sarı-Lacivert Çubuklu Fenerbahçe Forması!
 * Mounted cleanly onto `boneProps.chestFront` so our Channel Mascot proudly rocks the iconic Çubuklu!
 */
export const FbCubukluFront3D: React.FC = () => {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    // Iconic vertical Sarı-Lacivert Çubuklu stripes (5 crisp bars!)
    const stripes = ['#1e3a8a', '#facc15', '#1e3a8a', '#facc15', '#1e3a8a'];
    const sw = 512 / stripes.length;
    stripes.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(i * sw, 0, sw + 1, 512);
    });
    // Crisp white/navy collar
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 32);
    // Classic Shield Crest on heart side
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(365, 132, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(365, 132, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e3a8a';
    ctx.font = '900 34px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FB', 365, 134);
    // Crisp proud banner across chest
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(42, 240, 428, 92);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 6;
    ctx.strokeRect(42, 240, 428, 92);
    ctx.fillStyle = '#fde047';
    ctx.font = '900 50px "Arial Black", sans-serif';
    ctx.fillText('1907 ★ EMEK', 256, 288, 400);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  return (
    <mesh position={[0, 0, 0.04]}>
      <planeGeometry args={[1.78, 1.9]} />
      <meshStandardMaterial map={tex} roughness={0.5} />
    </mesh>
  );
};

/** 3D Gleaming Golden Championship Trophy */
export const GoldenTrophy3D: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => (
  <group position={position} rotation={rotation} scale={scale}>
    {/* Marble Base */}
    <mesh position={[0, 0.16, 0]} castShadow>
      <boxGeometry args={[0.72, 0.32, 0.72]} />
      <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.3} />
    </mesh>
    {/* Gold Stem */}
    <mesh position={[0, 0.56, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.22, 0.52, 14]} />
      <meshStandardMaterial color="#facc15" metalness={0.85} roughness={0.18} />
    </mesh>
    {/* Trophy Cup Bowl */}
    <mesh position={[0, 1.15, 0]} castShadow>
      <cylinderGeometry args={[0.48, 0.22, 0.78, 18]} />
      <meshStandardMaterial color="#fde047" metalness={0.88} roughness={0.14} emissive="#ca8a04" emissiveIntensity={0.22} />
    </mesh>
    {/* Twin Gold Handles */}
    {[-0.46, 0.46].map((hx, i) => (
      <mesh key={i} position={[hx, 1.18, 0]} rotation={[0, 0, i === 0 ? 0.3 : -0.3]}>
        <torusGeometry args={[0.2, 0.055, 8, 16]} />
        <meshStandardMaterial color="#facc15" metalness={0.88} roughness={0.16} />
      </mesh>
    ))}
  </group>
);

/** Blocky Referee Bowtie Pigeon (Black-White Stripes + Whistle + Optional Raised Red Card!) */
export const RefereePigeon3D: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  frame: number;
  showRedCard?: boolean;
  holdingTrophy?: boolean;
}> = ({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  frame,
  showRedCard = false,
  holdingTrophy = false,
}) => {
  const bob = Math.abs(Math.sin(frame * 0.26)) * 0.08;
  const wingFlap = showRedCard ? -1.15 : Math.sin(frame * 0.22) * 0.14;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={rotation} scale={scale}>
      {/* Striped Referee Torso */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[0.74, 0.68, 0.96]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      {[-0.24, 0, 0.24].map((sx, i) => (
        <mesh key={i} position={[sx, 0.55, 0.49]}>
          <boxGeometry args={[0.12, 0.66, 0.03]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}
      {/* Pigeon Head */}
      <mesh position={[0, 1.08, 0.28]} castShadow>
        <boxGeometry args={[0.52, 0.5, 0.52]} />
        <meshStandardMaterial color="#64748b" roughness={0.5} />
      </mesh>
      {/* Beak + Silver Referee Whistle */}
      <mesh position={[0, 1.02, 0.65]}>
        <coneGeometry args={[0.11, 0.28, 4]} />
        <meshStandardMaterial color="#f59e0b" />
      </mesh>
      <mesh position={[0.08, 0.98, 0.8]}>
        <cylinderGeometry args={[0.07, 0.07, 0.18, 10]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Eyes */}
      {[-0.18, 0.18].map((ex, i) => (
        <mesh key={i} position={[ex, 1.15, 0.55]}>
          <boxGeometry args={[0.1, 0.1, 0.04]} />
          <meshBasicMaterial color="#020617" />
        </mesh>
      ))}
      {/* Signature Red Bowtie */}
      <group position={[0, 0.78, 0.52]}>
        <mesh position={[-0.13, 0, 0]} rotation={[0, 0, 0.35]}>
          <boxGeometry args={[0.2, 0.14, 0.08]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <mesh position={[0.13, 0, 0]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.2, 0.14, 0.08]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
      </group>
      {/* Wings */}
      <mesh position={[-0.44, 0.62, -0.05]} rotation={[0, 0, Math.sin(frame * 0.2) * 0.12]} castShadow>
        <boxGeometry args={[0.18, 0.45, 0.75]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <group position={[0.44, 0.72, 0.05]} rotation={[0, 0, wingFlap]}>
        <mesh position={[0, -0.1, -0.1]} castShadow>
          <boxGeometry args={[0.18, 0.45, 0.75]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      </group>
      {/* Glowing Giant RED CARD held proudly straight up in the air! */}
      {showRedCard && (
        <mesh position={[0.66, 1.52, 0.28]} rotation={[0, -0.12, -0.14]} castShadow>
          <boxGeometry args={[0.56, 0.84, 0.07]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={1.35} />
        </mesh>
      )}
      {/* Optional Trophy extended forward */}
      {holdingTrophy && <GoldenTrophy3D position={[0, 0.35, 1.05]} scale={0.72} />}
      {/* Feet */}
      {[-0.16, 0.16].map((fx, i) => (
        <mesh key={i} position={[fx, 0.14, 0.05]}>
          <boxGeometry args={[0.08, 0.28, 0.08]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
      ))}
    </group>
  );
};

/** Floating Illuminated 3D VAR Monitor Screen */
export const VarScreen3D: React.FC<{
  title: string;
  subtitle: string;
  accentColor?: string;
  position: [number, number, number];
  scale?: number;
}> = ({title, subtitle, accentColor = '#ef4444', position, scale = 1}) => {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 420;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, 768, 420);
    // Top VAR header bar
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 0, 768, 92);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 54px "Arial Black", "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📺 VAR KARARI', 384, 48);
    // Border
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 754, 406);
    // Verdict text
    ctx.fillStyle = '#fde047';
    ctx.font = '900 72px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(title, 384, 215, 700);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText(subtitle, 384, 325, 700);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [title, subtitle, accentColor]);

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0, -0.14]} castShadow>
        <boxGeometry args={[4.4, 2.45, 0.24]} />
        <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh>
        <planeGeometry args={[4.2, 2.28]} />
        <meshBasicMaterial map={tex} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** Giant 3D Stadium Scoreboard ("0 - 0" -> "99 - 0") */
export const Scoreboard3D: React.FC<{
  scoreText: string;
  position: [number, number, number];
}> = ({scoreText, position}) => {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 320;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, 768, 320);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 754, 306);
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 44px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MASA BAŞI SKORBOARD', 384, 72);
    ctx.fillStyle = '#fde047';
    ctx.font = '900 132px "Arial Black", sans-serif';
    ctx.fillText(scoreText, 384, 210);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [scoreText]);

  return (
    <group position={position}>
      <mesh position={[0, 0, -0.16]} castShadow>
        <boxGeometry args={[5.4, 2.35, 0.28]} />
        <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh>
        <planeGeometry args={[5.2, 2.18]} />
        <meshBasicMaterial map={tex} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** Mysterious Glowing Sky "YAPI?!" Hologram for the Ali Koç Look-Up Meme Scene! */
export const SkyYapiHologram3D: React.FC<{
  position: [number, number, number];
  frame: number;
  visibleProgress: number;
}> = ({position, frame, visibleProgress}) => {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 320;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 768, 320);
    // Mysterious glowing cloud-frame
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 12;
    ctx.fillRect(16, 16, 736, 288);
    ctx.strokeRect(16, 16, 736, 288);
    ctx.fillStyle = '#fde047';
    ctx.font = '900 116px "Arial Black", "Montserrat", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('YAPI?! 👁️', 384, 130);
    ctx.fillStyle = '#f87171';
    ctx.font = '900 44px "Arial Black", "Montserrat", sans-serif';
    ctx.fillText('GİZLİ VAR ODASI — KAT: 99', 384, 245);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  if (visibleProgress <= 0.02) return null;
  return (
    <group
      position={[position[0], position[1] + Math.sin(frame * 0.08) * 0.25, position[2]]}
      scale={visibleProgress}
    >
      <mesh>
        <planeGeometry args={[5.8, 2.4]} />
        <meshBasicMaterial map={tex} transparent opacity={0.94 * visibleProgress} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/**
 * 2D Polaroid-Framed "Babamla Fenerbahçeli Fotoğrafımız" Card for Scene 0!
 * Features warm nostalgic gold-navy lighting + stylized Roblox Father & Son wearing Sarı-Lacivert Çubuklu!
 */
export const BabaFenerPhotoOverlay: React.FC<{
  scale: number;
  opacity: number;
  customPhotoSrc?: string | null;
}> = ({scale, opacity, customPhotoSrc = null}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at 50% 35%, #1e3a8a 0%, #090d1e 72%, #020617 100%)',
      opacity,
      zIndex: 42,
      pointerEvents: 'none',
    }}
  >
    {/* Subtle nostalgic stadium rays */}
    <div
      style={{
        position: 'absolute',
        top: '-10%',
        width: '120%',
        height: '55%',
        background: 'linear-gradient(180deg, rgba(250,204,21,0.22) 0%, rgba(30,58,138,0) 100%)',
      }}
    />

    {/* Polaroid Frame Card (positioned cleanly above bottom=27% subtitles!) */}
    <div
      style={{
        transform: `translateY(-150px) scale(${scale}) rotate(-1.5deg)`,
        backgroundColor: '#fefce8',
        padding: '24px 24px 48px 24px',
        borderRadius: 18,
        boxShadow: '0 28px 90px rgba(0,0,0,0.85), 0 0 55px rgba(250, 204, 21, 0.35)',
        border: '6px solid #facc15',
        width: 760,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {customPhotoSrc ? (
        <img
          src={customPhotoSrc}
          alt="Baba Oğul Fenerbahçe"
          style={{
            width: 720,
            height: 760,
            objectFit: 'cover',
            borderRadius: 10,
            border: '4px solid #1e3a8a',
          }}
        />
      ) : (
        /* Crisp Nostalgic Stylized Father & Son Fenerbahçe Stadium Portrait (SVG) */
        <svg
          width="720"
          height="740"
          viewBox="0 0 720 740"
          style={{borderRadius: 10, border: '4px solid #1e3a8a', display: 'block'}}
        >
          <defs>
            <linearGradient id="stadSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="55%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#ca8a04" />
            </linearGradient>
            <pattern id="cubuklu" width="44" height="44" patternUnits="userSpaceOnUse">
              <rect width="22" height="44" fill="#1e3a8a" />
              <rect x="22" width="22" height="44" fill="#facc15" />
            </pattern>
          </defs>
          {/* Warm Nostalgic Stadium Background */}
          <rect width="720" height="740" fill="url(#stadSky)" />
          {/* Floodlights */}
          <circle cx="120" cy="110" r="68" fill="#fef08a" opacity="0.28" />
          <circle cx="120" cy="110" r="26" fill="#fef9c3" opacity="0.9" />
          <circle cx="600" cy="110" r="68" fill="#fef08a" opacity="0.28" />
          <circle cx="600" cy="110" r="26" fill="#fef9c3" opacity="0.9" />
          {/* Stadium Stands */}
          <rect x="0" y="420" width="720" height="320" fill="#172554" />
          <rect x="0" y="420" width="720" height="18" fill="#facc15" />
          {/* Stadium Banner */}
          <rect x="115" y="168" width="490" height="76" rx="14" fill="#0f172a" stroke="#facc15" strokeWidth="5" />
          <text
            x="360"
            y="218"
            textAnchor="middle"
            fill="#fde047"
            fontFamily="Arial Black, sans-serif"
            fontSize="36"
            fontWeight="900"
          >
            KADIKÖY • 1907 💛💙
          </text>

          {/* FATHER (Left, tall Roblox blocky style, Sarı-Lacivert Çubuklu + scarf!) */}
          <g transform="translate(155, 290)">
            {/* Body */}
            <rect x="18" y="142" width="168" height="245" rx="22" fill="url(#cubuklu)" stroke="#0f172a" strokeWidth="7" />
            {/* Left Arm */}
            <rect x="-42" y="152" width="58" height="188" rx="18" fill="#1e3a8a" stroke="#0f172a" strokeWidth="6" />
            {/* Right Arm wrapping lovingly around son's shoulder! */}
            <rect x="172" y="156" width="142" height="58" rx="18" fill="#facc15" stroke="#0f172a" strokeWidth="6" />
            {/* Head */}
            <rect x="44" y="16" width="118" height="118" rx="26" fill="#fcd5b5" stroke="#0f172a" strokeWidth="6" />
            {/* Dad Hair + Warm Mustache + Proud Smile */}
            <rect x="38" y="4" width="130" height="40" rx="14" fill="#1f2937" />
            <circle cx="84" cy="68" r="7" fill="#0f172a" />
            <circle cx="122" cy="68" r="7" fill="#0f172a" />
            <path d="M 80 94 Q 103 82 126 94" stroke="#1f2937" strokeWidth="9" fill="none" strokeLinecap="round" />
            <path d="M 86 106 Q 103 119 120 106" stroke="#0f172a" strokeWidth="6" fill="none" strokeLinecap="round" />
            {/* Sarı-Lacivert Scarf */}
            <rect x="34" y="132" width="138" height="32" rx="10" fill="#facc15" stroke="#1e3a8a" strokeWidth="5" />
          </g>

          {/* YOUNG MASCOT SON (Right, smaller Roblox blocky style, Sarı-Lacivert Çubuklu + tiny dark shades!) */}
          <g transform="translate(385, 378)">
            {/* Body */}
            <rect x="16" y="114" width="142" height="198" rx="20" fill="url(#cubuklu)" stroke="#0f172a" strokeWidth="7" />
            {/* Arms */}
            <rect x="-28" y="124" width="46" height="145" rx="15" fill="#facc15" stroke="#0f172a" strokeWidth="6" />
            <rect x="156" y="124" width="46" height="145" rx="15" fill="#1e3a8a" stroke="#0f172a" strokeWidth="6" />
            {/* Head */}
            <rect x="36" y="12" width="102" height="102" rx="22" fill="#fcd5b5" stroke="#0f172a" strokeWidth="6" />
            {/* Mascot Messy Hair */}
            <rect x="30" y="2" width="114" height="34" rx="12" fill="#1f1a17" />
            {/* Iconic Round Black Sunglasses even as a kid! */}
            <circle cx="68" cy="60" r="16" fill="#090d16" stroke="#334155" strokeWidth="4" />
            <circle cx="106" cy="60" r="16" fill="#090d16" stroke="#334155" strokeWidth="4" />
            <line x1="84" y1="60" x2="90" y2="60" stroke="#334155" strokeWidth="4" />
            {/* Big Proud Smile */}
            <path d="M 70 88 Q 87 104 104 88" stroke="#0f172a" strokeWidth="6" fill="none" strokeLinecap="round" />
          </g>

          {/* Warm Film Grain Vignette */}
          <rect width="720" height="740" fill="none" stroke="rgba(254, 240, 138, 0.35)" strokeWidth="18" />
        </svg>
      )}

      {/* Handwritten Polaroid Caption */}
      <div
        style={{
          marginTop: 28,
          fontFamily: '"Arial Black", "Montserrat", "Noto Sans", sans-serif',
          fontSize: 38,
          fontWeight: 900,
          color: '#1e3a8a',
          letterSpacing: 1,
          textAlign: 'center',
        }}
      >
        💛💙 BABA MİRASI — 1907 GENLERİ
      </div>
    </div>
  </div>
);
