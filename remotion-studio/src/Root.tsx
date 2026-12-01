import React from 'react';
import { Composition } from 'remotion';
import './styles.css';
import { RobotFuchka3D } from './compositions/RobotFuchka3D';
import { RealAvatarShowcase } from './compositions/RealAvatarShowcase';
import { DEFAULT_AUTO_DEMO_SPEC, UniversalAuto3D } from './compositions/UniversalAuto3D';
import { AutoVideoSpec, directVideoSpec } from './director/autoDirector';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="UniversalAuto3D"
        component={UniversalAuto3D as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={600}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={DEFAULT_AUTO_DEMO_SPEC as unknown as Record<string, unknown>}
        calculateMetadata={({ props }) => {
          const spec = (props as unknown as AutoVideoSpec) || DEFAULT_AUTO_DEMO_SPEC;
          const fps = spec.fps ?? 30;
          const width = spec.width ?? 1080;
          const height = spec.height ?? 1920;
          const directed = directVideoSpec(spec);
          const totalFrames = directed.reduce(
            (acc, s) => acc + Math.max(30, Math.round(s.durationSec * fps)),
            0
          );
          return {
            durationInFrames: Math.max(30, totalFrames),
            fps,
            width,
            height,
          };
        }}
      />
      <Composition
        id="RobotFuchka3D"
        component={RobotFuchka3D}
        durationInFrames={600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RealAvatarShowcase"
        component={RealAvatarShowcase}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
