import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  AutoVideoSpec,
  DirectedActor,
  DirectedScene,
  directVideoSpec,
} from '../director/autoDirector';
import { CinemaCameraRig } from '../components/3d/CinemaCameraRig';
import { CuteRobot3D } from '../components/3d/CuteRobot3D';
import { GLBCharacter3D } from '../components/3d/GLBCharacter3D';
import { CHARACTER_CATALOG } from '../components/3d/mocapLibrary';
import { ENVIRONMENT_META, SceneEnvironment3D } from '../components/3d/SceneEnvironments3D';
import {
  BanglaPillBadge,
  BanglaSpeechBubble,
  BanglaTitlePlate,
} from '../components/ui/BanglaOverlays';

const DirectedActorView: React.FC<{ actor: DirectedActor }> = ({ actor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const profile = CHARACTER_CATALOG[actor.character];
  const scale = actor.scale ?? profile.defaultScale;

  const walkDur = actor.walkDurationSec ?? 1.8;
  const isWalking = Boolean(actor.walkFrom) && t < walkDur;

  let pos: [number, number, number] = actor.position;
  if (actor.walkFrom) {
    const p = interpolate(t, [0, walkDur], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    });
    pos = [
      interpolate(p, [0, 1], [actor.walkFrom[0], actor.position[0]]),
      interpolate(p, [0, 1], [actor.walkFrom[1], actor.position[1]]),
      interpolate(p, [0, 1], [actor.walkFrom[2], actor.position[2]]),
    ];
  }

  if (actor.character === 'robot_cute') {
    return (
      <CuteRobot3D
        position={pos}
        rotation={actor.rotation ?? [0, 0, 0]}
        scale={scale}
        mood={actor.robotMood ?? 'smile_love'}
      />
    );
  }

  if (actor.character === 'robot_expressive') {
    return (
      <GLBCharacter3D
        modelPath={profile.modelPath}
        animation={actor.robotAnim ?? 'Wave'}
        position={pos}
        rotation={actor.rotation ?? [0, 0, 0]}
        scale={scale}
        phase={actor.phase ?? 0}
      />
    );
  }

  const activeMocap = isWalking
    ? (actor.walkMocap ?? 'walk')
    : (actor.mocap ?? 'idle');

  return (
    <GLBCharacter3D
      key={`${actor.character}-${activeMocap}`}
      modelPath={profile.modelPath}
      mocap={activeMocap}
      expression={actor.expression ?? 'smile'}
      autoBlink={true}
      lockRootXZ={true}
      position={pos}
      rotation={actor.rotation ?? [0, 0, 0]}
      scale={scale}
      phase={actor.phase ?? 0}
    />
  );
};

interface ScheduledScene {
  scene: DirectedScene;
  from: number;
  durationInFrames: number;
}

export const DEFAULT_AUTO_DEMO_SPEC: AutoVideoSpec = {
  title: 'অটো ৩ডি সিনেমা স্টুডিও ডেমো',
  fps: 30,
  width: 1080,
  height: 1920,
  transitionFrames: 12,
  showSubtitles: false,
  scenes: [
    {
      durationSec: 5,
      title: 'অনুচ্ছেদ ১১ — গণতন্ত্র',
      description: 'The Constitution book open to Part II, Article 11 glowing',
      badge: 'বাংলাদেশের সংবিধান',
    },
    {
      durationSec: 5,
      title: 'জনগণের অংশগ্রহণ',
      description: 'People standing in a voting queue casting vote into ballot box',
      badge: 'মৌলিক অধিকার ও ভোট',
    },
    {
      durationSec: 5,
      title: 'ন্যায় ও মানুষের মর্যাদা',
      description: 'A balance scale, justice on one side and equality on the other',
      badge: 'সবাই সমান',
    },
    {
      durationSec: 5,
      title: 'অর্থনৈতিক নীতি ও প্রশাসন',
      description: 'Elected representatives making economic policy at administration table',
      badge: 'রাষ্ট্রের দায়িত্ব',
    },
  ],
};

/**
 * Universal Auto-Directed 3D Composition.
 * Uses ONE persistent WebGL <ThreeCanvas> across all scenes (zero multi-context GPU spikes,
 * instant model reuse, supports 15s to 5min+ multi-scene videos with smooth cinema transitions).
 */
export const UniversalAuto3D: React.FC<AutoVideoSpec> = (props) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const transitionFrames = Math.max(4, props.transitionFrames ?? 12);
  const isLandscape = width > height;

  const schedule: ScheduledScene[] = useMemo(() => {
    const directed = directVideoSpec(props);
    let cursor = 0;
    return directed.map((scene) => {
      const durationInFrames = Math.max(30, Math.round(scene.durationSec * fps));
      const entry = { scene, from: cursor, durationInFrames };
      cursor += durationInFrames;
      return entry;
    });
  }, [props, fps]);

  // Determine currently active scene for sky gradient & smooth dip-fade transition
  const activeEntry =
    schedule.find((s) => frame >= s.from && frame < s.from + s.durationInFrames) ??
    schedule[schedule.length - 1];

  const meta = ENVIRONMENT_META[activeEntry.scene.environment];
  const localFrame = frame - activeEntry.from;
  const halfFade = Math.max(3, Math.floor(transitionFrames / 2));

  const fadeInAlpha =
    activeEntry.from > 0
      ? interpolate(localFrame, [0, halfFade], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const fadeOutAlpha =
    activeEntry !== schedule[schedule.length - 1]
      ? interpolate(
          localFrame,
          [activeEntry.durationInFrames - halfFade, activeEntry.durationInFrames],
          [0, 1],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 0;
  const transitionVeilOpacity = Math.max(fadeInAlpha, fadeOutAlpha);

  return (
    <AbsoluteFill style={{ background: meta.skyGradient }}>
      {props.musicPath && (
        <Audio src={staticFile(props.musicPath)} volume={props.musicVolume ?? 0.25} />
      )}
      {props.voicePath && (
        <Audio src={staticFile(props.voicePath)} volume={props.voiceVolume ?? 1.0} />
      )}

      {/* ONE Persistent High-Performance WebGL Canvas for all scenes */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{ position: [0, 1.85, isLandscape ? 5.6 : 8.4], fov: isLandscape ? 38 : 42 }}
      >
        {schedule.map(({ scene, from, durationInFrames }) => (
          <Sequence
            key={`3d-${scene.id}-${from}`}
            from={from}
            durationInFrames={durationInFrames}
            layout="none"
          >
            <CinemaCameraRig
              motion={scene.cameraMotion}
              baseDistance={isLandscape ? 5.6 : 8.4}
              baseHeight={1.85}
              targetY={1.26}
            />
            <SceneEnvironment3D type={scene.environment} showHeroProp={scene.showHeroProp} />
            {scene.actors.map((actor, idx) => (
              <DirectedActorView key={`${scene.id}-actor-${idx}`} actor={actor} />
            ))}
          </Sequence>
        ))}
      </ThreeCanvas>

      {/* Crisp Bangla 2D Cinema Overlays synced per scene */}
      {schedule.map(({ scene, from, durationInFrames }) => {
        const sceneMeta = ENVIRONMENT_META[scene.environment];
        return (
          <Sequence
            key={`ui-${scene.id}-${from}`}
            from={from}
            durationInFrames={durationInFrames}
          >
            <BanglaTitlePlate text={scene.title} gradient={sceneMeta.accentGradient} />

            {scene.badge && (
              <BanglaPillBadge
                text={scene.badge}
                top={isLandscape ? 250 : 385}
                startFrame={10}
                bg={sceneMeta.badgeGradient}
              />
            )}

            {scene.speechBubble && (
              <BanglaSpeechBubble
                text={scene.speechBubble}
                x={isLandscape ? Math.round(width * 0.72) : 760}
                y={isLandscape ? 320 : 620}
                startFrame={18}
                tail="right"
              />
            )}

            {props.showSubtitles && scene.subtitle && (
              <div
                style={{
                  position: 'absolute',
                  left: 56,
                  right: 56,
                  bottom: isLandscape ? 58 : 135,
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    fontFamily: "'Hind Siliguri', sans-serif",
                    fontWeight: 700,
                    fontSize: isLandscape ? 34 : 38,
                    lineHeight: 1.38,
                    color: '#ffffff',
                    textAlign: 'center',
                    background: 'rgba(10, 18, 30, 0.78)',
                    border: '2px solid rgba(255,255,255,0.22)',
                    borderRadius: 24,
                    padding: '16px 32px',
                    maxWidth: '94%',
                    boxShadow: '0 14px 36px rgba(0,0,0,0.42)',
                  }}
                >
                  {scene.subtitle}
                </div>
              </div>
            )}
          </Sequence>
        );
      })}

      {/* Smooth Cinema Dip Transition Veil between scenes */}
      {transitionVeilOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#070c14',
            opacity: transitionVeilOpacity * 0.88,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
