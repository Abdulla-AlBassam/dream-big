import { SmoothScroll } from "./overlay/SmoothScroll";
import { SceneClient } from "./scene/SceneClient";
import { Manifesto } from "./overlay/Manifesto";
import { EndFlash } from "./overlay/EndFlash";
import { AudioGate } from "./overlay/AudioGate";
import { MuteButton } from "./overlay/MuteButton";

export default function Home() {
  return (
    <SmoothScroll>
      <SceneClient />
      <Manifesto />
      <MuteButton />
      <EndFlash />
      <AudioGate />
      <main style={{ height: "700vh" }} aria-hidden="true" />
    </SmoothScroll>
  );
}
