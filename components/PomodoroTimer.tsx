"use client";

import { useEffect, useRef, useState } from "react";
import { useLocalStorage } from "@/lib/useLocalStorage";

const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

type Mode = "work" | "break";

function format(seconds: number) {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function chime() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    /* audio not available */
  }
}

export default function PomodoroTimer() {
  const [mode, setMode] = useState<Mode>("work");
  const [secondsLeft, setSecondsLeft] = useState(WORK_SECONDS);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useLocalStorage<number>(
    "todo.pomodoros",
    0,
  );

  // Mirror state into refs so the interval callback reads current values
  // without re-subscribing every tick.
  const modeRef = useRef(mode);
  const secondsRef = useRef(secondsLeft);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    secondsRef.current = secondsLeft;
  }, [secondsLeft]);

  // Tick every second while running; transition phases when we hit zero.
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      if (secondsRef.current > 1) {
        setSecondsLeft((s) => s - 1);
        return;
      }
      // Phase complete.
      chime();
      if (modeRef.current === "work") {
        setSessions((n) => n + 1);
        setMode("break");
        setSecondsLeft(BREAK_SECONDS);
      } else {
        setMode("work");
        setSecondsLeft(WORK_SECONDS);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [running, setSessions]);

  const total = mode === "work" ? WORK_SECONDS : BREAK_SECONDS;
  const progress = 1 - secondsLeft / total;

  function reset() {
    setRunning(false);
    setMode("work");
    setSecondsLeft(WORK_SECONDS);
  }

  function skip() {
    setSecondsLeft(0);
  }

  const isWork = mode === "work";
  const accent = isWork ? "text-violet-400" : "text-emerald-400";
  const ringColor = isWork ? "#a78bfa" : "#34d399";

  // SVG ring geometry
  const R = 30;
  const C = 2 * Math.PI * R;

  return (
    <div className="fixed right-4 top-4 z-50 select-none">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-300/60 bg-white/80 p-3 pr-4 shadow-lg backdrop-blur-md dark:border-white/10 dark:bg-white/5">
        {/* Progress ring with time inside */}
        <div className="relative h-[72px] w-[72px]">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 72 72">
            <circle
              cx="36"
              cy="36"
              r={R}
              fill="none"
              strokeWidth="6"
              className="stroke-slate-200 dark:stroke-white/10"
            />
            <circle
              cx="36"
              cy="36"
              r={R}
              fill="none"
              strokeWidth="6"
              stroke={ringColor}
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - progress)}
              className="transition-[stroke-dashoffset] duration-500 ease-linear"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-xl leading-none tabular-nums">
              {format(secondsLeft)}
            </span>
            <span
              className={`text-[10px] font-semibold uppercase tracking-wider ${accent}`}
            >
              {isWork ? "Focus" : "Break"}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-1.5">
          <div className="flex gap-1.5">
            <button
              onClick={() => setRunning((r) => !r)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white shadow transition active:scale-95 ${
                isWork
                  ? "bg-violet-600 hover:bg-violet-500"
                  : "bg-emerald-600 hover:bg-emerald-500"
              }`}
            >
              {running ? "Pause" : "Start"}
            </button>
            <button
              onClick={reset}
              aria-label="Reset timer"
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 active:scale-95 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
            >
              Reset
            </button>
          </div>
          <button
            onClick={skip}
            className="text-left text-[10px] font-medium uppercase tracking-wider text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
          >
            Skip → {isWork ? "break" : "focus"} · {sessions} done
          </button>
        </div>
      </div>
    </div>
  );
}
