/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReactNode, useEffect, useRef, useState } from "react";
import { GameEngine } from "./game/GameEngine";

const ControlButton = ({
  code,
  label,
  className = "",
  isRound = false,
}: {
  code: string;
  label?: ReactNode;
  className?: string;
  isRound?: boolean;
}) => {
  const triggerDown = () =>
    window.dispatchEvent(new KeyboardEvent("keydown", { code }));
  const triggerUp = () =>
    window.dispatchEvent(new KeyboardEvent("keyup", { code }));

  return (
    <button
      onPointerDown={(e) => {
        e.preventDefault();
        triggerDown();
      }}
      onPointerUp={(e) => {
        e.preventDefault();
        triggerUp();
      }}
      onPointerLeave={(e) => {
        e.preventDefault();
        triggerUp();
      }}
      className={`select-none touch-none active:scale-95 transition-transform flex items-center justify-center font-bold text-zinc-800 ${className} ${isRound ? "rounded-full" : "rounded"}`}
    >
      {label}
    </button>
  );
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isGameboyMode, setIsGameboyMode] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Initialize the Vanilla JS Game Engine
    const engine = new GameEngine(canvasRef.current);
    engine.start();

    // Cleanup the game loop on unmount
    return () => {
      engine.stop();
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-950 text-white selection:bg-none relative">
      <button
        onClick={() => setIsGameboyMode(!isGameboyMode)}
        className="absolute top-4 right-4 px-4 py-2 bg-zinc-800 text-zinc-300 rounded hover:bg-zinc-700 font-mono text-xs z-50 transition-colors"
      >
        {isGameboyMode ? "Switch to Fullscreen Mode" : "Switch to Gameboy Mode"}
      </button>

      {!isGameboyMode && (
        <h1 className="text-4xl font-bold tracking-[0.2em] text-zinc-200 font-mono mb-6">
          WOLFIES CHAINVERSE
        </h1>
      )}

      {/* Main Container */}
      <div
        className={`flex flex-col items-center max-w-full transition-all duration-500 ${isGameboyMode ? "p-6 bg-zinc-300 rounded-t-xl rounded-b-[3rem] shadow-2xl border-b-8 border-r-8 border-zinc-400 w-auto" : "w-full max-w-5xl px-4"}`}
      >
        {/* Screen/Canvas Container */}
        <div
          className={`relative w-full flex justify-center ${isGameboyMode ? "mb-6" : ""}`}
        >
          {isGameboyMode && (
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-16 h-1 bg-zinc-400 rounded-full opacity-50"></div>
          )}

          <div
            className={
              isGameboyMode
                ? "p-4 bg-zinc-800 rounded-t-xl rounded-b-3xl"
                : "w-full p-2 bg-zinc-900 rounded-xl shadow-2xl border border-zinc-800"
            }
          >
            <div
              className={
                isGameboyMode
                  ? "p-1 bg-black rounded-sm border-b-2 border-r-2 border-zinc-700"
                  : "w-full"
              }
            >
              <canvas
                id="game-canvas"
                ref={canvasRef}
                // Native Resolution: 240x160 for gameboy, larger for fullscreen
                width={isGameboyMode ? 240 : 960}
                height={isGameboyMode ? 160 : 640}
                // Scale up CSS
                className={`w-full aspect-[3/2] object-contain ${isGameboyMode ? "max-w-[720px] rounded-sm" : "rounded-lg"}`}
                style={{ imageRendering: "pixelated" }}
              />
            </div>
            {isGameboyMode && (
              <div className="text-zinc-500 font-mono text-xs tracking-wider uppercase mt-3 text-center">
                WOLFIES CHAINVERSE COLOR
              </div>
            )}
          </div>
        </div>

        {/* Controls Layout */}
        {isGameboyMode && (
          <>
            <div className="flex justify-between w-full max-w-[720px] px-8 sm:px-16 mt-4 gap-8">
              {/* D-Pad */}
              <div className="relative w-32 h-32 flex-shrink-0">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-zinc-800 z-10 rounded-sm"></div>
                <ControlButton
                  code="ArrowUp"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-12 bg-zinc-800 rounded-t flex items-start pt-1 text-zinc-600 hover:bg-zinc-700 active:bg-zinc-900"
                  label="▲"
                />
                <ControlButton
                  code="ArrowDown"
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-12 bg-zinc-800 rounded-b flex items-end pb-1 text-zinc-600 hover:bg-zinc-700 active:bg-zinc-900"
                  label="▼"
                />
                <ControlButton
                  code="ArrowLeft"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-12 h-10 bg-zinc-800 rounded-l flex justify-start pl-1 text-zinc-600 hover:bg-zinc-700 active:bg-zinc-900"
                  label="◀"
                />
                <ControlButton
                  code="ArrowRight"
                  className="absolute right-0 top-1/2 -translate-y-1/2 w-12 h-10 bg-zinc-800 rounded-r flex justify-end pr-1 text-zinc-600 hover:bg-zinc-700 active:bg-zinc-900"
                  label="▶"
                />
              </div>

              {/* Action Buttons */}
              <div className="relative w-32 h-32 flex-shrink-0">
                <div className="absolute right-0 top-4">
                  <ControlButton
                    code="Enter"
                    isRound
                    className="w-14 h-14 bg-red-600 border-b-4 border-red-800 hover:bg-red-500 active:border-b-0 active:translate-y-1 text-red-950 text-xl"
                    label="A"
                  />
                </div>
                <div className="absolute left-0 bottom-4">
                  <ControlButton
                    code="Escape"
                    isRound
                    className="w-14 h-14 bg-red-600 border-b-4 border-red-800 hover:bg-red-500 active:border-b-0 active:translate-y-1 text-red-950 text-xl"
                    label="B"
                  />
                </div>
              </div>
            </div>

            {/* Start/Select Buttons */}
            <div className="flex justify-center gap-6 mt-12 mb-8">
              <div className="flex flex-col items-center">
                <ControlButton
                  code="KeyM"
                  className="w-16 h-4 bg-zinc-800 rounded-full rotate-[-20deg] hover:bg-zinc-700 active:bg-zinc-900"
                />
                <span className="text-zinc-600 font-bold text-xs uppercase mt-3 tracking-widest">
                  Select
                </span>
              </div>
              <div className="flex flex-col items-center">
                <ControlButton
                  code="Enter"
                  className="w-16 h-4 bg-zinc-800 rounded-full rotate-[-20deg] hover:bg-zinc-700 active:bg-zinc-900"
                />
                <span className="text-zinc-600 font-bold text-xs uppercase mt-3 tracking-widest">
                  Start
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      {!isGameboyMode && (
        <div className="mt-6 text-zinc-500 font-mono text-sm tracking-wider uppercase flex flex-wrap justify-center gap-6 max-w-3xl text-center">
          <span>WASD/Arrows: Move</span>
          <span>B: Battle</span>
          <span>M: Menu</span>
          <span>Enter: Select</span>
          <span>Esc/Backspace: Back</span>
        </div>
      )}
    </div>
  );
}
