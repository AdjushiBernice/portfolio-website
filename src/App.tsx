import { lazy, Suspense } from "react";
import { useGame } from "./state";
import { Site } from "./ui/Site";
import { useReducedMotion } from "./useReducedMotion";

const Game = lazy(() => import("./ui/Game"));

export default function App() {
  const mode = useGame((state) => state.mode);
  const reducedMotion = useReducedMotion();
  if (mode === "boot") return <Site reducedMotion={reducedMotion} />;

  return (
    <Suspense
      fallback={
        <div className="world-load" role="status">
          <p>Opening the interactive experience</p>
        </div>
      }
    >
      <Game reducedMotion={reducedMotion} />
    </Suspense>
  );
}
