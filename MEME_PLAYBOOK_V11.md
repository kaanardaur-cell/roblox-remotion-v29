# Engine V11 — Viral "In This Town" Meme Playbook & Production Guide

This playbook maps 2025–2026 viral Shorts/TikTok meme beats directly to Engine V11 **Camera Angles**, **Weird Characters**, **2D Overlays**, and **SFXRegistry Keys**.

| Viral Meme Pattern | When to Trigger | Best V11 Camera Angle | V11 2D Overlay | V11 SFX Key |
| :--- | :--- | :--- | :--- | :--- |
| **Aura Farming (`+10,000 AURA`)** | Protagonist stays deadpan/calm while town goes crazy | `crowdWalkThrough` or `wormEyeSkyline` | `<AuraCounterHUD delta={10000} />` + `<SigmaEditFlash />` | `v11AuraGain` + `v11RizzChord` |
| **Aura Loss (`-999,999 AURA`)** | Rival trips, fails, or says something dumb | `snapZoomTriple` | `<AuraCounterHUD delta={-999999} />` | `v11AuraLoss` + `v11Boowomp` |
| **0.5x Gen-Z Panic Stare** | Character realizes they messed up / weird NPC closeup | `fisheyeCloseUp` | `<ThousandYardStareVignette />` | `v11VineBoom` |
| **Bro Is Cooked / Wasted** | Punchline climax or ultimate fail | `securityCctv` or `drunkSpinChaos` | `<GtaStatusBanner title="BRO IS COOKED" />` | `v11GtaWasted` |
| **Emergency Town Meeting** | Mayor/crowd discovers someone broke the town rule | `overheadGodSpin` or `snapZoomTriple` | `<EmergencyMeetingBanner />` | `v11EmergencyKlaxon` |
| **Brain Buffering (0 IQ)** | Rival tries basic math or freezes mid-sentence | `fisheyeCloseUp` | `<LoadingBrainWheel />` | `v11WindowsError` |
| **CCTV Caught in 4K** | Showing bizarre late-night town rule footage | `securityCctv` | `<CctvTimestampOverlay />` | `v11CrowdGasp` |
| **Brainrot Overload (999%)** | Multiple Italian Brainrot / weird NPCs acting wild | `drunkSpinChaos` or `carDashCam` | `<BrainrotMeterHUD targetPercent={999} />` | `v11GoofyBongo` + `v11MetalPipe` |

## Quick Copy-Paste Setup (Busy Metro City + Official Mascot + Weird Crowd)
```tsx
import {CHANNEL_MASCOT_PROPS} from '../components/ChannelMascot';
import {ModernRobloxCharacter} from '../components/ModernRobloxCharacter';
import {BustlingMetroTown, DenseCrowdLayer} from '../locations';
import {WeirdNpcSpawner} from '../components/WeirdCharacterFactory';
import {AuraCounterHUD, CctvTimestampOverlay, GtaStatusBanner} from '../vfx/MemeEngineV11';

<BustlingMetroTown mood="day" enableRealShadows showTraffic />
<DenseCrowdLayer count={12} safeCenterCorridorHalfWidth={3.4} />
<WeirdNpcSpawner count={6} safeCenterCorridorHalfWidth={3.2} />
<ModernRobloxCharacter {...CHANNEL_MASCOT_PROPS} pose="walk" mood="chill" position={[0, 0, 0]} smoothPhysics />
```
