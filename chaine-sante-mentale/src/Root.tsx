import { Composition } from "remotion";
import { NuitDouce } from "./tests/NuitDouce";
import { Carnet } from "./tests/Carnet";
import { Neon } from "./tests/Neon";

const FPS = 30;
const DURATION = 17 * FPS;

export const RemotionRoot = () => {
  return (
    <>
      <Composition id="Test-A-NuitDouce" component={NuitDouce} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
      <Composition id="Test-B-Carnet" component={Carnet} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
      <Composition id="Test-C-Neon" component={Neon} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
    </>
  );
};
