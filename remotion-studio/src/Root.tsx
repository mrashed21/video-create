import React from 'react';
import { Composition } from 'remotion';
import './styles.css';
import { RobotFuchka3D } from './compositions/RobotFuchka3D';
import { RealAvatarShowcase } from './compositions/RealAvatarShowcase';
import { DaduNatiClip, DaduNatiSaatjon60s } from './compositions/DaduNatiSaatjon3D';
import { DaduNati2D60s, DaduNati2DClip } from './compositions/DaduNatiCartoon2D';
import { DEFAULT_AUTO_DEMO_SPEC, UniversalAuto3D } from './compositions/UniversalAuto3D';
import {
  VictoryDayConstitution60s,
  VictoryDayThumbnail,
} from './compositions/VictoryDayConstitution60s';
import {
  ConstitutionEp24Article21,
  ConstitutionEp24BookEmbossed,
  ConstitutionEp24Thumbnail,
} from './compositions/ConstitutionEp24Article21';
import {
  SadarghatOldDhaka120s,
  SadarghatThumbnail,
} from './compositions/SadarghatOldDhaka120s';
import {
  GazipurDistrict120s,
  GazipurThumbnail,
} from './compositions/GazipurDistrict120s';
import {
  BhawalNationalPark120s,
  BhawalThumbnail,
} from './compositions/BhawalNationalPark120s';
import {
  SafariPark120s,
  SafariParkThumbnail,
} from './compositions/SafariPark120s';
import {
  BhawalRajbari120s,
  BhawalRajbariThumbnail,
} from './compositions/BhawalRajbari120s';
import {
  NuhashPalli120s,
  NuhashPalliThumbnail,
} from './compositions/NuhashPalli120s';
import {
  NarayanganjDistrict120s,
  NarayanganjThumbnail,
} from './compositions/NarayanganjDistrict120s';
import {
  JatiyaSangsadPart2_120s,
  JatiyaSangsadPart2Thumbnail,
} from './compositions/JatiyaSangsadPart2_120s';
import {
  ConstitutionEp25Article22,
  ConstitutionEp25BookEmbossed,
  ConstitutionEp25Thumbnail,
} from './compositions/ConstitutionEp25Article22';
import {
  ConstitutionEp20Article18,
  ConstitutionEp20BookEmbossed,
  ConstitutionEp20Thumbnail,
} from './compositions/ConstitutionEp20Article18';
import {
  ConstitutionEp26Article23,
  ConstitutionEp26BookEmbossed,
  ConstitutionEp26Thumbnail,
} from './compositions/ConstitutionEp26Article23';
import {
  ConstitutionEp27Article23A,
  ConstitutionEp27BookEmbossed,
  ConstitutionEp27OpenAmendmentBook,
  ConstitutionEp27Thumbnail,
} from './compositions/ConstitutionEp27Article23A';
import {
  ConstitutionEp28Article24,
  ConstitutionEp28BookEmbossed,
  ConstitutionEp28Thumbnail,
} from './compositions/ConstitutionEp28Article24';
import {
  ConstitutionEp29Article25,
  ConstitutionEp29BookEmbossed,
  ConstitutionEp29Thumbnail,
} from './compositions/ConstitutionEp29Article25';
import {
  LalbaghHeritage3D,
  LalbaghHeritage3DThumbnail,
} from './compositions/LalbaghHeritage3D';
import {
  CurzonHallHeritage3D,
  CurzonHall3DThumbnail,
} from './compositions/CurzonHallHeritage3D';
import {
  AhsanManzilHeritage3D,
  AhsanManzil3DThumbnail,
} from './compositions/AhsanManzilHeritage3D';
import {
  KamalapurStationHeritage3D,
  KamalapurStation3DThumbnail,
} from './compositions/KamalapurStationHeritage3D';
import {
  HsiaTerminal3Heritage3D,
  HsiaTerminal3DThumbnail,
} from './compositions/HsiaTerminal3Heritage3D';
import {
  PadmaBridgeHeritage3D,
  PadmaBridge3DThumbnail,
} from './compositions/PadmaBridgeHeritage3D';
import {
  RooppurNuclearHeritage3D,
  RooppurNuclearShorts3D,
  RooppurNuclear3DThumbnail,
} from './compositions/RooppurNuclearHeritage3D';
import { HeritagePersonShowcase3D } from './compositions/HeritagePersonShowcase3D';
import {
  DhakaMetroHeritage3D,
  DhakaMetroShorts3D,
  DhakaMetro3DThumbnail,
} from './compositions/DhakaMetroHeritage3D';
import {
  TomorrowVsToday3D,
  TomorrowVsTodayThumbnail,
} from './compositions/TomorrowVsToday3D';
import {
  UnseenTears3D,
  UnseenTearsThumbnail,
} from './compositions/UnseenTears3D';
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
      <Composition
        id="DaduNatiSaatjon60s"
        component={DaduNatiSaatjon60s}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      {[1, 2, 3, 4, 5, 6].map((clipNum) => (
        <Composition
          key={clipNum}
          id={`DaduNatiClip${clipNum}`}
          component={DaduNatiClip as unknown as React.FC<Record<string, unknown>>}
          durationInFrames={300}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ clipNum }}
        />
      ))}
      <Composition
        id="DaduNati2D60s"
        component={DaduNati2D60s}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      {[1, 2, 3, 4, 5, 6].map((clipNum) => (
        <Composition
          key={`2d-${clipNum}`}
          id={`DaduNati2DClip${clipNum}`}
          component={DaduNati2DClip as unknown as React.FC<Record<string, unknown>>}
          durationInFrames={300}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ clipNum }}
        />
      ))}
      <Composition
        id="VictoryDayConstitution60s"
        component={VictoryDayConstitution60s}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="VictoryDayThumbnail"
        component={VictoryDayThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp24Article21"
        component={ConstitutionEp24Article21}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp24Thumbnail"
        component={ConstitutionEp24Thumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp24BookEmbossed"
        component={ConstitutionEp24BookEmbossed}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SadarghatOldDhaka120s"
        component={SadarghatOldDhaka120s}
        durationInFrames={3600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SadarghatThumbnail"
        component={SadarghatThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="GazipurDistrict120s"
        component={GazipurDistrict120s}
        durationInFrames={3600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="GazipurThumbnail"
        component={GazipurThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BhawalNationalPark120s"
        component={BhawalNationalPark120s}
        durationInFrames={3600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BhawalThumbnail"
        component={BhawalThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SafariPark120s"
        component={SafariPark120s}
        durationInFrames={3600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SafariParkThumbnail"
        component={SafariParkThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BhawalRajbari120s"
        component={BhawalRajbari120s}
        durationInFrames={3600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BhawalRajbariThumbnail"
        component={BhawalRajbariThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="NuhashPalli120s"
        component={NuhashPalli120s}
        durationInFrames={3600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="NuhashPalliThumbnail"
        component={NuhashPalliThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="NarayanganjDistrict120s"
        component={NarayanganjDistrict120s}
        durationInFrames={3600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="NarayanganjThumbnail"
        component={NarayanganjThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="JatiyaSangsadPart2-120s"
        component={JatiyaSangsadPart2_120s}
        durationInFrames={3600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="JatiyaSangsadPart2Thumbnail"
        component={JatiyaSangsadPart2Thumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp25Article22"
        component={ConstitutionEp25Article22}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp25BookEmbossed"
        component={ConstitutionEp25BookEmbossed}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp25Thumbnail"
        component={ConstitutionEp25Thumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp20Article18"
        component={ConstitutionEp20Article18}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp20BookEmbossed"
        component={ConstitutionEp20BookEmbossed}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp20Thumbnail"
        component={ConstitutionEp20Thumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp26Article23"
        component={ConstitutionEp26Article23}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp26BookEmbossed"
        component={ConstitutionEp26BookEmbossed}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp26Thumbnail"
        component={ConstitutionEp26Thumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp27Article23A"
        component={ConstitutionEp27Article23A}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp27BookEmbossed"
        component={ConstitutionEp27BookEmbossed}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp27OpenAmendmentBook"
        component={ConstitutionEp27OpenAmendmentBook}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp27Thumbnail"
        component={ConstitutionEp27Thumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp28Article24"
        component={ConstitutionEp28Article24}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp28BookEmbossed"
        component={ConstitutionEp28BookEmbossed}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp28Thumbnail"
        component={ConstitutionEp28Thumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp29Article25"
        component={ConstitutionEp29Article25}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp29BookEmbossed"
        component={ConstitutionEp29BookEmbossed}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ConstitutionEp29Thumbnail"
        component={ConstitutionEp29Thumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="LalbaghHeritage3D"
        component={LalbaghHeritage3D}
        durationInFrames={3600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="LalbaghHeritage3DThumbnail"
        component={LalbaghHeritage3DThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="CurzonHallHeritage3D"
        component={CurzonHallHeritage3D}
        durationInFrames={7200}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="CurzonHall3DThumbnail"
        component={CurzonHall3DThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AhsanManzilHeritage3D"
        component={AhsanManzilHeritage3D}
        durationInFrames={7200}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AhsanManzil3DThumbnail"
        component={AhsanManzil3DThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="KamalapurStationHeritage3D"
        component={KamalapurStationHeritage3D}
        durationInFrames={7200}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="KamalapurStation3DThumbnail"
        component={KamalapurStation3DThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="HsiaTerminal3Heritage3D"
        component={HsiaTerminal3Heritage3D}
        durationInFrames={7200}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="HsiaTerminal3DThumbnail"
        component={HsiaTerminal3DThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PadmaBridgeHeritage3D"
        component={PadmaBridgeHeritage3D}
        durationInFrames={7200}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PadmaBridge3DThumbnail"
        component={PadmaBridge3DThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RooppurNuclearHeritage3D"
        component={RooppurNuclearHeritage3D}
        durationInFrames={7200}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RooppurNuclearShorts3D"
        component={RooppurNuclearShorts3D}
        durationInFrames={5100}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RooppurNuclear3DThumbnail"
        component={RooppurNuclear3DThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="HeritagePersonShowcase3D"
        component={HeritagePersonShowcase3D}
        durationInFrames={360}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="DhakaMetroHeritage3D"
        component={DhakaMetroHeritage3D}
        durationInFrames={7200}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="DhakaMetroShorts3D"
        component={DhakaMetroShorts3D}
        durationInFrames={5100}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="DhakaMetro3DThumbnail"
        component={DhakaMetro3DThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TomorrowVsToday3D"
        component={TomorrowVsToday3D}
        durationInFrames={1200}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TomorrowVsTodayThumbnail"
        component={TomorrowVsTodayThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="UnseenTears3D"
        component={UnseenTears3D}
        durationInFrames={840}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="UnseenTearsThumbnail"
        component={UnseenTearsThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
