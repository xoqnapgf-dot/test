import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useApp } from "../state";

/**
 * Post stack: AO (ultra only) -> bloom -> ACES tone mapping -> vignette -> SMAA.
 * The composer disables the renderer's own tone mapping, so ToneMapping is explicit.
 */
export function Effects() {
  const quality = useApp((s) => s.quality);
  if (quality === "low") return null;
  if (quality === "ultra") {
    return (
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <N8AO aoRadius={0.5} intensity={2.4} distanceFalloff={0.7} halfRes quality="medium" />
        <Bloom luminanceThreshold={1.0} luminanceSmoothing={0.35} mipmapBlur intensity={0.6} radius={0.75} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette eskil={false} offset={0.25} darkness={0.5} />
        <SMAA />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom luminanceThreshold={1.0} luminanceSmoothing={0.35} mipmapBlur intensity={0.6} radius={0.75} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette eskil={false} offset={0.25} darkness={0.5} />
      <SMAA />
    </EffectComposer>
  );
}
