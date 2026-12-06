import { Composition } from "remotion";
import { ExcelShort, TOTAL_FRAMES, FPS } from "./Composition";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="ExcelShort"
    component={ExcelShort}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
