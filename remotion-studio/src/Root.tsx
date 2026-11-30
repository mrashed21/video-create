import React from 'react';
import { Composition } from 'remotion';
import './styles.css';
import { RobotFuchka3D } from './compositions/RobotFuchka3D';
import { RealAvatarShowcase } from './compositions/RealAvatarShowcase';

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
