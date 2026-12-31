import { Composition, Still } from "remotion";
import { CharTest } from "./dev/CharTest";
import { LookSetup } from "./dev/LookSetup";
import { CastSheet } from "./dev/CastSheet";
import { LeoPortrait } from "./dev/LeoPortrait";
import { ProfilePic, YTBanner } from "./dev/ChannelArt";
import { Episode01 } from "./episodes/Ep01_SheSaidOk/Episode01";
import { Cover01 } from "./episodes/Ep01_SheSaidOk/Cover01";
import { DURATION, FPS } from "./episodes/Ep01_SheSaidOk/script";
import { Episode02, Cover02 } from "./episodes/Ep02_HeldTheDoor/Episode02";
import { DURATION as DURATION02 } from "./episodes/Ep02_HeldTheDoor/script";
import { Episode03, Cover03 } from "./episodes/Ep03_LoveYouBye/Episode03";
import { DURATION as DURATION03 } from "./episodes/Ep03_LoveYouBye/script";
import { Episode04, Cover04 } from "./episodes/Ep04_Cleo/Episode04";
import { DURATION as DURATION04 } from "./episodes/Ep04_Cleo/script";
import { Episode05, Cover05 } from "./episodes/Ep05_Checkout/Episode05";
import { DURATION as DURATION05 } from "./episodes/Ep05_Checkout/script";
import { Episode06, Cover06 } from "./episodes/Ep06_SameWay/Episode06";
import { DURATION as DURATION06 } from "./episodes/Ep06_SameWay/script";
import { Episode07, Cover07 } from "./episodes/Ep07_OnThree/Episode07";
import { DURATION as DURATION07 } from "./episodes/Ep07_OnThree/script";
import { Episode08, Cover08 } from "./episodes/Ep08_Gift/Episode08";
import { DURATION as DURATION08 } from "./episodes/Ep08_Gift/script";
import { Episode09, Cover09 } from "./episodes/Ep09_MomsBox/Episode09";
import { DURATION as DURATION09 } from "./episodes/Ep09_MomsBox/script";
import { Episode10, Cover10 } from "./episodes/Ep10_Chrismyear/Episode10";
import { DURATION as DURATION10 } from "./episodes/Ep10_Chrismyear/script";
import { Episode11, Cover11 } from "./episodes/Ep11_Midnight/Episode11";
import { DURATION as DURATION11 } from "./episodes/Ep11_Midnight/script";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Ep01" component={Episode01} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1080} height={1920} />
      <Still id="Cover01" component={Cover01} width={1080} height={1920} />
      <Still id="Cover02" component={Cover02} width={1080} height={1920} />
      <Composition id="Ep02" component={Episode02} durationInFrames={Math.round(DURATION02 * FPS)} fps={FPS} width={1080} height={1920} />
      <Composition id="Ep03" component={Episode03} durationInFrames={Math.round(DURATION03 * FPS)} fps={FPS} width={1080} height={1920} />
      <Still id="Cover03" component={Cover03} width={1080} height={1920} />
      <Composition id="Ep04" component={Episode04} durationInFrames={Math.round(DURATION04 * FPS)} fps={FPS} width={1080} height={1920} />
      <Still id="Cover04" component={Cover04} width={1080} height={1920} />
      <Composition id="Ep05" component={Episode05} durationInFrames={Math.round(DURATION05 * FPS)} fps={FPS} width={1080} height={1920} />
      <Still id="Cover05" component={Cover05} width={1080} height={1920} />
      <Composition id="Ep06" component={Episode06} durationInFrames={Math.round(DURATION06 * FPS)} fps={FPS} width={1080} height={1920} />
      <Still id="Cover06" component={Cover06} width={1080} height={1920} />
      <Composition id="Ep07" component={Episode07} durationInFrames={Math.round(DURATION07 * FPS)} fps={FPS} width={1080} height={1920} />
      <Still id="Cover07" component={Cover07} width={1080} height={1920} />
      <Composition id="Ep08" component={Episode08} durationInFrames={Math.round(DURATION08 * FPS)} fps={FPS} width={1080} height={1920} />
      <Still id="Cover08" component={Cover08} width={1080} height={1920} />
      <Composition id="Ep09" component={Episode09} durationInFrames={Math.round(DURATION09 * FPS)} fps={FPS} width={1080} height={1920} />
      <Still id="Cover09" component={Cover09} width={1080} height={1920} />
      <Composition id="Ep10" component={Episode10} durationInFrames={Math.round(DURATION10 * FPS)} fps={FPS} width={1080} height={1920} />
      <Still id="Cover10" component={Cover10} width={1080} height={1920} />
      <Composition id="Ep11" component={Episode11} durationInFrames={Math.round(DURATION11 * FPS)} fps={FPS} width={1080} height={1920} />
      <Still id="Cover11" component={Cover11} width={1080} height={1920} />
      <Composition id="CharTest" component={CharTest} durationInFrames={30} fps={30} width={1080} height={1920} />
      <Still id="LookSetup" component={LookSetup} width={1080} height={1920} />
      <Still id="CastSheet" component={CastSheet} width={1080} height={1920} />
      <Still id="LeoClose" component={LeoPortrait} width={1080} height={1920} defaultProps={{ shot: "close" as const }} />
      <Still id="ProfilePic" component={ProfilePic} width={1080} height={1080} />
      <Still id="YTBanner" component={YTBanner} width={2560} height={1440} />
      <Still id="LeoFull" component={LeoPortrait} width={1080} height={1920} defaultProps={{ shot: "full" as const }} />
    </>
  );
};
