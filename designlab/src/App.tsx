import { useEffect } from "react";
import { Shell } from "./components/Shell";
import { Specimen } from "./components/specimen/Specimen";
import { useStore } from "./store";
import { loadFont } from "./lib/fonts";

export function App() {
  const typo = useStore((s) => s.config.typography);

  useEffect(() => {
    void loadFont(typo.display.family);
    void loadFont(typo.body.family);
    void loadFont(typo.code.family);
  }, [typo.display.family, typo.body.family, typo.code.family]);

  return (
    <Shell>
      <Specimen />
    </Shell>
  );
}
