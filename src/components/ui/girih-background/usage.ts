export const girihBackgroundUsage = `import { GirihBackground } from "@/components/ui/girih-background";

export default function Hero() {
  return (
    <section className="relative isolate min-h-[90vh] overflow-hidden bg-[#0a0b0e] text-[#eeebe3]">
      <GirihBackground
        accentColor="#3d66fa"   // lamp, glaze and reveal edge
        origin={[0.72, 0.55]}   // where the reveal starts and the light rests
        fade="auto"             // "auto" | "left" | "bottom" | "none"
        className="-z-10"
      />

      <div className="mx-auto max-w-6xl px-6 pt-40">
        <h1 className="text-6xl font-medium tracking-tight">Software, built with geometric discipline.</h1>
      </div>
    </section>
  );
}
`;
