import React, { useEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CuteRobot3D } from '../components/3d/CuteRobot3D';
import { DhakaStreet3D, FuchkaCart3D, FuchkaPlate3D } from '../components/3d/DhakaStreet3D';
import { GLBCharacter3D } from '../components/3d/GLBCharacter3D';
import {
  BanglaPillBadge,
  BanglaSpeechBubble,
  BanglaTitlePlate,
} from '../components/ui/BanglaOverlays';

const CameraRig: React.FC<{ pos: [number, number, number]; target: [number, number, number] }> = ({
  pos,
  target,
}) => {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(target[0], target[1], target[2]);
  }, [camera, pos, target]);
  return null;
};

const Scene1SpicyDhaka3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const isSpicy = t >= 2.35;
  const camZ = interpolate(frame, [0, 300], [9.2, 8.2], { extrapolateRight: 'clamp' });
  const shakeDecay = t >= 2.35 && t <= 2.95 ? Math.pow(1 - (t - 2.35) / 0.6, 1.5) : 0;
  const shakeX = shakeDecay * Math.sin(t * 58) * 0.18;
  const shakeY = shakeDecay * Math.cos(t * 72) * 0.14;

  const burstPop =
    t >= 2.45
      ? spring({ frame: frame - Math.round(2.45 * fps), fps, config: { damping: 10, stiffness: 200 } })
      : 0;

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #56b0f5 0%, #bde0fb 44%, #fff3d6 72%, #dcd6c8 100%)',
      }}
    >
      <ThreeCanvas width={width} height={height} shadows camera={{ position: [shakeX, 1.95 + shakeY, camZ], fov: 42 }}>
        <CameraRig pos={[shakeX, 1.95 + shakeY, camZ]} target={[0, 1.32, 0]} />

        <DhakaStreet3D mode="day" />
        <FuchkaCart3D position={[1.15, 0, -1.85]} rotation={[0, -0.32, 0]} />

        {/* Real 3D Rigged Textured Human Crowd laughing on Dhaka street! */}
        <GLBCharacter3D
          modelPath="models/Michelle.glb"
          animation={0}
          speed={isSpicy ? 1.35 : 0.7}
          position={[-1.48, 0, -0.25]}
          rotation={[0, 0.48, 0]}
          scale={1.12}
        />

        <GLBCharacter3D
          modelPath="models/brunette.glb"
          pose={isSpicy ? 'laugh' : 'idle'}
          expression={isSpicy ? 'laugh' : 'smile'}
          position={[-0.78, 0, -1.15]}
          rotation={[0, 0.28, 0]}
          scale={1.08}
          phase={0.5}
        />

        <GLBCharacter3D
          modelPath="models/avaturn.glb"
          pose={isSpicy ? 'laugh' : 'idle'}
          expression={isSpicy ? 'laugh' : 'smile'}
          position={[1.32, 0, -0.22]}
          rotation={[0, -0.45, 0]}
          scale={1.08}
          phase={1.2}
        />

        {/* Hero Glossy 3D Cute Robot eating spicy Dhaka Fuchka! */}
        <CuteRobot3D
          position={[0, 0, 0.45]}
          rotation={[0, 0, 0]}
          scale={0.95}
          mood={isSpicy ? 'spicy_cry' : 'eating'}
        />
        <FuchkaPlate3D
          position={[0, isSpicy ? 0.52 : 0.66 + Math.sin(t * 4) * 0.04, 1.05]}
          scale={0.95}
          spicy={true}
        />
      </ThreeCanvas>

      {/* Crisp Bangla 2D Cinema Overlays */}
      <BanglaTitlePlate text="ঢাকার ঝাল ফুচকা!" gradient={['#ef4444', '#b91c1c']} />

      {/* Comic Starburst Reaction ("উফ! কী ঝাল!") */}
      {burstPop > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: 375,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            transform: `scale(${burstPop}) rotate(-4deg)`,
          }}
        >
          <div
            style={{
              fontFamily: "'Hind Siliguri', sans-serif",
              fontWeight: 700,
              fontSize: 56,
              color: '#dc2626',
              background: 'radial-gradient(circle, #fef08a 30%, #facc15 100%)',
              border: '6px solid #18181b',
              borderRadius: 36,
              padding: '16px 44px',
              boxShadow: '0 20px 44px rgba(0,0,0,0.34)',
            }}
          >
            উফ! কী ঝাল!
          </div>
        </div>
      )}

      {/* Positioned cleanly above human heads with zero face overlap */}
      <BanglaSpeechBubble text="হা হা হা!" x={215} y={620} startFrame={Math.round(3.8 * fps)} tail="left" />
      <BanglaSpeechBubble
        text="রোবটেরও ঝাল লাগে!"
        x={810}
        y={620}
        startFrame={Math.round(5.0 * fps)}
        tail="right"
      />
    </AbsoluteFill>
  );
};

const Scene2WarmSunset3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const isSmiling = t >= 2.8;
  const walkProgress = interpolate(t, [0.3, 2.1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const boyX = interpolate(walkProgress, [0, 1], [2.45, 0.92]);
  const plateX = interpolate(t, [1.8, 2.7], [boyX - 0.35, 0.14], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const camZ = interpolate(frame, [0, 300], [8.2, 7.2], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #58467a 0%, #d97866 26%, #f8b86a 54%, #ffe0a3 74%, #a87b60 100%)',
      }}
    >
      <ThreeCanvas width={width} height={height} shadows camera={{ position: [0, 1.75, camZ], fov: 42 }}>
        <CameraRig pos={[0, 1.75, camZ]} target={[0, 1.25, 0]} />

        <DhakaStreet3D mode="sunset" />

        {/* Cute 3D Robot transforms from sad to beaming happy smile with glowing heart! */}
        <CuteRobot3D
          position={[-0.78, 0, 0.25]}
          rotation={[0, 0.28, 0]}
          scale={0.98}
          mood={isSmiling ? 'smile_love' : 'sad'}
        />

        {/* Real Photorealistic Rigged 3D Human Character (Avaturn GLB) walking up & warmly sharing fuchka! */}
        <GLBCharacter3D
          modelPath="models/avaturn.glb"
          pose={walkProgress < 0.96 ? 'walk' : 'offer'}
          expression="warm"
          position={[boyX, 0, 0.2]}
          rotation={[0, -0.45, 0]}
          scale={0.92}
        />

        {/* Shared 3D Plate of Sweet Fuchka */}
        <FuchkaPlate3D
          position={[plateX, 0.86 + Math.sin(t * 2.5) * 0.03, 0.68]}
          scale={1.0}
          spicy={false}
        />
      </ThreeCanvas>

      {/* Heartwarming Bangla Overlays */}
      <BanglaTitlePlate text="একটু ভালোবাসা, অনেক হাসি" gradient={['#ea580c', '#9f1239']} />

      <BanglaSpeechBubble
        text="এই নাও, মিষ্টি ফুচকা!"
        x={755}
        y={650}
        startFrame={Math.round(2.2 * fps)}
        tail="right"
      />

      <BanglaPillBadge
        text="বন্ধুত্বের কোনো সীমা নেই"
        top={410}
        startFrame={Math.round(3.8 * fps)}
        bg="linear-gradient(135deg, #f43f5e, #e11d48)"
      />
    </AbsoluteFill>
  );
};

export const RobotFuchka3D: React.FC = () => {
  return (
    <AbsoluteFill>
      <Audio src={staticFile('audio/fuchka_music.wav')} volume={0.9} />
      <Audio src={staticFile('audio/fuchka_sfx.wav')} volume={0.85} />
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={306}>
          <Scene1SpicyDhaka3D />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 12 })}
        />
        <TransitionSeries.Sequence durationInFrames={306}>
          <Scene2WarmSunset3D />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
