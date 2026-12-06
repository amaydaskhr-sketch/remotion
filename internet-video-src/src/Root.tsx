import { Composition } from "remotion";
import { HowInternetWorks, TOTAL_FRAMES, FPS } from "./Composition";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="HowInternetWorks"
    component={HowInternetWorks}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={1920}
    height={1080}
  />
);
