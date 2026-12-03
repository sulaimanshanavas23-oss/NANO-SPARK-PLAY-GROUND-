"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bot,
  ChevronDown,
  Lightbulb,
  Play,
  RotateCcw,
  SkipForward,
  Star,
  Trophy,
} from "lucide-react";
import type { Workspace } from "blockly";
import { cn } from "@/src/lib/utils";

type Direction = 0 | 1 | 2 | 3;

type RobotState = {
  r: number;
  c: number;
  dir: Direction;
  led: boolean;
  blinks: number;
};

type Command =
  | { kind: "move" }
  | { kind: "left" }
  | { kind: "right" }
  | { kind: "led"; on: boolean }
  | { kind: "wait"; seconds: number }
  | { kind: "repeat"; times: number; body: Command[] }
  | { kind: "ifClear"; body: Command[] };

type Action =
  | { type: "move" }
  | { type: "left" }
  | { type: "right" }
  | { type: "bump" }
  | { type: "led"; on: boolean }
  | { type: "wait"; seconds: number };

type Level = {
  id: number;
  name: string;
  hint: string;
  goal: "star" | "blink";
  start: RobotState;
  star?: [number, number];
  walls: [number, number][];
  requireLoop?: boolean;
};

const SIZE = 8;

const levels: Level[] = [
  {
    id: 1,
    name: "Reach the star",
    hint: "Move forward until the robot reaches the star.",
    goal: "star",
    start: { r: 6, c: 1, dir: 0, led: false, blinks: 0 },
    star: [6, 5],
    walls: [],
  },
  {
    id: 2,
    name: "Avoid the wall",
    hint: "Turn around the wall to reach the star.",
    goal: "star",
    start: { r: 6, c: 1, dir: 0, led: false, blinks: 0 },
    star: [4, 5],
    walls: [
      [6, 3],
      [5, 3],
      [4, 3],
    ],
  },
  {
    id: 3,
    name: "Use a loop",
    hint: "The star is far away. Use a repeat block instead of many move blocks.",
    goal: "star",
    start: { r: 6, c: 1, dir: 0, led: false, blinks: 0 },
    star: [6, 6],
    walls: [],
    requireLoop: true,
  },
  {
    id: 4,
    name: "Blink the LED",
    hint: "Turn the LED on and off twice using a repeat block.",
    goal: "blink",
    start: { r: 4, c: 3, dir: 0, led: false, blinks: 0 },
    walls: [],
    requireLoop: true,
  },
  {
    id: 5,
    name: "Final maze",
    hint: "Find a safe path through the maze. A loop can help you travel far.",
    goal: "star",
    start: { r: 6, c: 1, dir: 0, led: false, blinks: 0 },
    star: [1, 7],
    walls: [
      [6, 4],
      [5, 4],
      [4, 4],
      [3, 4],
      [2, 4],
      [1, 3],
      [1, 4],
      [2, 2],
      [4, 6],
    ],
  },
];

const DIR_VECTORS: Record<Direction, [number, number]> = {
  0: [0, 1],
  1: [1, 0],
  2: [0, -1],
  3: [-1, 0],
};

const keyOf = (r: number, c: number) => `${r},${c}`;

function cloneState(state: RobotState): RobotState {
  return { ...state };
}

function applyAction(state: RobotState, action: Action): RobotState {
  const next = cloneState(state);
  if (action.type === "left") next.dir = ((next.dir + 3) % 4) as Direction;
  if (action.type === "right") next.dir = ((next.dir + 1) % 4) as Direction;
  if (action.type === "move") {
    const [dr, dc] = DIR_VECTORS[next.dir];
    next.r += dr;
    next.c += dc;
  }
  if (action.type === "led") {
    next.led = action.on;
    next.blinks = action.on ? state.blinks + 1 : state.blinks;
  }
  return next;
}

function simulate(commands: Command[], level: Level) {
  const state = cloneState(level.start);
  const actions: Action[] = [];
  const walls = new Set(level.walls.map(([r, c]) => keyOf(r, c)));
  let usedLoop = false;

  const canMove = (r: number, c: number, dir: Direction) => {
    const [dr, dc] = DIR_VECTORS[dir];
    const nr = r + dr;
    const nc = c + dc;
    return (
      nr >= 0 &&
      nr < SIZE &&
      nc >= 0 &&
      nc < SIZE &&
      !walls.has(keyOf(nr, nc))
    );
  };

  const run = (list: Command[]) => {
    for (const command of list) {
      if (command.kind === "left") {
        state.dir = ((state.dir + 3) % 4) as Direction;
        actions.push({ type: "left" });
      } else if (command.kind === "right") {
        state.dir = ((state.dir + 1) % 4) as Direction;
        actions.push({ type: "right" });
      } else if (command.kind === "move") {
        if (canMove(state.r, state.c, state.dir)) {
          const [dr, dc] = DIR_VECTORS[state.dir];
          state.r += dr;
          state.c += dc;
          actions.push({ type: "move" });
        } else {
          actions.push({ type: "bump" });
        }
      } else if (command.kind === "led") {
        state.led = command.on;
        if (command.on) state.blinks += 1;
        actions.push({ type: "led", on: command.on });
      } else if (command.kind === "wait") {
        actions.push({ type: "wait", seconds: command.seconds });
      } else if (command.kind === "repeat") {
        usedLoop = true;
        const times = Math.max(0, Math.min(20, Math.floor(command.times)));
        for (let i = 0; i < times; i += 1) run(command.body);
      } else if (command.kind === "ifClear") {
        if (canMove(state.r, state.c, state.dir)) run(command.body);
      }
    }
  };

  run(commands);
  return { actions, usedLoop };
}

function goalMet(state: RobotState, level: Level, usedLoop: boolean) {
  if (level.requireLoop && !usedLoop) return false;
  if (level.goal === "blink") return state.blinks >= 2;
  return Boolean(
    level.star && state.r === level.star[0] && state.c === level.star[1],
  );
}

function parseCommands(block: unknown): Command[] {
  const commands: Command[] = [];
  let current = block as
    | (Record<string, unknown> & {
        type: string;
        getFieldValue?: (name: string) => string | number;
        getInputTargetBlock?: (name: string) => unknown;
        getNextBlock?: () => unknown;
      })
    | null;

  while (current) {
    const type = current.type;
    if (type === "motion_move") commands.push({ kind: "move" });
    else if (type === "motion_turn_left") commands.push({ kind: "left" });
    else if (type === "motion_turn_right") commands.push({ kind: "right" });
    else if (type === "lights_led") {
      commands.push({
        kind: "led",
        on: String(current.getFieldValue?.("STATE") ?? "on") === "on",
      });
    } else if (type === "wait_seconds") {
      commands.push({
        kind: "wait",
        seconds: Number(current.getFieldValue?.("SECONDS") ?? 1),
      });
    } else if (type === "controls_repeat_ext") {
      const times = Number(current.getFieldValue?.("TIMES") ?? 0);
      const body = current.getInputTargetBlock?.("DO");
      commands.push({
        kind: "repeat",
        times,
        body: body ? parseCommands(body) : [],
      });
    } else if (type === "logic_if_clear") {
      const body = current.getInputTargetBlock?.("DO");
      commands.push({
        kind: "ifClear",
        body: body ? parseCommands(body) : [],
      });
    }
    current = (current.getNextBlock?.() as typeof current) ?? null;
  }
  return commands;
}

function pseudoCode(commands: Command[], indent = 1): string[] {
  const pad = "  ".repeat(indent);
  const lines: string[] = [];
  for (const command of commands) {
    if (command.kind === "move") lines.push(`${pad}moveForward();`);
    else if (command.kind === "left") lines.push(`${pad}turnLeft();`);
    else if (command.kind === "right") lines.push(`${pad}turnRight();`);
    else if (command.kind === "led")
      lines.push(`${pad}digitalWrite(LED, ${command.on ? "HIGH" : "LOW"});`);
    else if (command.kind === "wait")
      lines.push(`${pad}delay(${Math.round(command.seconds * 1000)});`);
    else if (command.kind === "repeat") {
      lines.push(
        `${pad}for (int i = 0; i < ${Math.max(
          0,
          Math.floor(command.times),
        )}; i++) {`,
      );
      lines.push(...pseudoCode(command.body, indent + 1));
      lines.push(`${pad}}`);
    } else if (command.kind === "ifClear") {
      lines.push(`${pad}if (pathClear()) {`);
      lines.push(...pseudoCode(command.body, indent + 1));
      lines.push(`${pad}}`);
    }
  }
  return lines;
}

function delayFor(action: Action) {
  if (action.type === "wait") return Math.min(1500, action.seconds * 500);
  return 300;
}

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });

const toolbox = {
  kind: "categoryToolbox",
  contents: [
    {
      kind: "category",
      name: "Motion",
      colour: "#FFB300",
      contents: [
        { kind: "block", type: "motion_move" },
        { kind: "block", type: "motion_turn_left" },
        { kind: "block", type: "motion_turn_right" },
      ],
    },
    {
      kind: "category",
      name: "Loops",
      colour: "#FF7043",
      contents: [
        {
          kind: "block",
          type: "controls_repeat_ext",
          inputs: {
            TIMES: { shadow: { type: "math_number", fields: { NUM: 3 } } },
            DO: { shadow: { type: "motion_move" } },
          },
        },
      ],
    },
    {
      kind: "category",
      name: "Logic",
      colour: "#42A5F5",
      contents: [
        {
          kind: "block",
          type: "logic_if_clear",
          inputs: { DO: { shadow: { type: "motion_move" } } },
        },
      ],
    },
    {
      kind: "category",
      name: "Lights",
      colour: "#FFD54F",
      contents: [{ kind: "block", type: "lights_led" }],
    },
    {
      kind: "category",
      name: "Wait",
      colour: "#AB47BC",
      contents: [{ kind: "block", type: "wait_seconds" }],
    },
  ],
};

let blocksDefined = false;

export function BlockCodingLab() {
  const blocklyRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<Workspace | null>(null);
  const plannedRef = useRef<Action[] | null>(null);
  const usedLoopRef = useRef(false);
  const executedRef = useRef(0);
  const robotRef = useRef<RobotState>(cloneState(levels[0].start));
  const runToken = useRef(0);

  const [levelIndex, setLevelIndex] = useState(0);
  const level = levels[levelIndex];
  const [robot, setRobot] = useState<RobotState>(cloneState(level.start));
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState(level.hint);
  const [pseudo, setPseudo] = useState("// Drag blocks into the workspace.");
  const [completed, setCompleted] = useState<number[]>([]);

  const walls = useMemo(() => new Set(level.walls.map(([r, c]) => keyOf(r, c))), [level]);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        window.localStorage.getItem("nano.block-coding.levels") ?? "[]",
      );
      if (Array.isArray(saved)) setCompleted(saved);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "nano.block-coding.levels",
        JSON.stringify(completed),
      );
    } catch {
      /* ignore */
    }
  }, [completed]);

  useEffect(() => {
    let disposed = false;
    let changeListener: ((event: unknown) => void) | null = null;

    async function init() {
      const Blockly = (await import("blockly")) as typeof import("blockly");
      if (disposed || !blocklyRef.current) return;

      if (!blocksDefined) {
        Blockly.common.defineBlocksWithJsonArray([
          {
            type: "motion_move",
            message0: "move forward",
            previousStatement: null,
            nextStatement: null,
            colour: "#FFB300",
            tooltip: "Move the robot one square forward.",
          },
          {
            type: "motion_turn_left",
            message0: "turn left",
            previousStatement: null,
            nextStatement: null,
            colour: "#FFB300",
            tooltip: "Turn the robot to its left.",
          },
          {
            type: "motion_turn_right",
            message0: "turn right",
            previousStatement: null,
            nextStatement: null,
            colour: "#FFB300",
            tooltip: "Turn the robot to its right.",
          },
          {
            type: "logic_if_clear",
            message0: "if path clear %1 %2",
            args0: [
              { type: "input_dummy" },
              { type: "input_statement", name: "DO" },
            ],
            previousStatement: null,
            nextStatement: null,
            colour: "#42A5F5",
            tooltip: "Run the blocks inside only when the next square is safe.",
          },
          {
            type: "lights_led",
            message0: "LED %1",
            args0: [
              {
                type: "field_dropdown",
                name: "STATE",
                options: [
                  ["on", "on"],
                  ["off", "off"],
                ],
              },
            ],
            previousStatement: null,
            nextStatement: null,
            colour: "#FFD54F",
            tooltip: "Turn the robot LED on or off.",
          },
          {
            type: "wait_seconds",
            message0: "wait %1 seconds",
            args0: [
              {
                type: "field_number",
                name: "SECONDS",
                value: 1,
                min: 0,
                max: 5,
                precision: 0.5,
              },
            ],
            previousStatement: null,
            nextStatement: null,
            colour: "#AB47BC",
            tooltip: "Pause before the next block.",
          },
        ]);
        blocksDefined = true;
      }

      const workspace = Blockly.inject(blocklyRef.current, {
        toolbox,
        renderer: "zelos",
        sounds: false,
        grid: { spacing: 24, length: 3, colour: "#e5e0d2", snap: true },
        zoom: { controls: true, wheel: true, startScale: 0.85, minScale: 0.5, maxScale: 1.4 },
        trashcan: true,
      });
      workspaceRef.current = workspace;

      changeListener = () => {
        plannedRef.current = null;
        executedRef.current = 0;
        const commands = workspace
          .getTopBlocks(true)
          .flatMap((block: unknown) => parseCommands(block));
        const lines = pseudoCode(commands);
        setPseudo(
          lines.length
            ? `void loop() {\n${lines.join("\n")}\n}`
            : "// Drag blocks into the workspace.",
        );
      };
      workspace.addChangeListener(changeListener);
    }

    init();

    return () => {
      disposed = true;
      if (workspaceRef.current && changeListener) {
        workspaceRef.current.removeChangeListener(changeListener);
      }
      workspaceRef.current?.dispose();
      workspaceRef.current = null;
    };
  }, []);

  function resetRobot(nextLevel = level) {
    runToken.current += 1;
    plannedRef.current = null;
    usedLoopRef.current = false;
    executedRef.current = 0;
    const start = cloneState(nextLevel.start);
    robotRef.current = start;
    setRobot(start);
    setRunning(false);
    setMessage(nextLevel.hint);
  }

  function chooseLevel(index: number) {
    setLevelIndex(index);
    resetRobot(levels[index]);
  }

  function plan() {
    const workspace = workspaceRef.current;
    const commands: Command[] = workspace
      ? workspace
          .getTopBlocks(true)
          .flatMap((block: unknown) => parseCommands(block))
      : [];
    const result = simulate(commands, level);
    plannedRef.current = result.actions;
    usedLoopRef.current = result.usedLoop;
    return result;
  }

  function completeLevel() {
    runToken.current += 1;
    setRunning(false);
    setMessage(`Level complete! ${"⭐".repeat(completed.includes(level.id) ? 0 : 1)}`);
    setCompleted((current) =>
      current.includes(level.id) ? current : [...current, level.id],
    );
  }

  async function runProgram() {
    if (running) return;
    const token = runToken.current + 1;
    runToken.current = token;
    const { actions, usedLoop } = plan();
    executedRef.current = 0;
    const start = cloneState(level.start);
    robotRef.current = start;
    setRobot(start);
    setRunning(true);
    setMessage("Running your program…");

    let state = start;
    for (let index = 0; index < actions.length; index += 1) {
      if (runToken.current !== token) return;
      const action = actions[index];
      state = applyAction(state, action);
      robotRef.current = state;
      setRobot({ ...state });
      executedRef.current = index + 1;
      if (goalMet(state, level, usedLoop)) {
        completeLevel();
        return;
      }
      await sleep(delayFor(action));
    }

    if (runToken.current !== token) return;
    setRunning(false);
    if (level.requireLoop && !usedLoop) {
      setMessage("Almost! This level needs a repeat loop. Add one and try again.");
    } else {
      setMessage("Program finished. Try again or add more blocks!");
    }
  }

  function stepProgram() {
    if (running) return;
    if (!plannedRef.current) {
      const result = plan();
      const start = cloneState(level.start);
      robotRef.current = start;
      setRobot(start);
      executedRef.current = 0;
      if (!result.actions.length) {
        setMessage("Add some blocks first, then press Step.");
        return;
      }
    }
    const actions = plannedRef.current;
    const action = actions?.[executedRef.current];
    if (!action) {
      setMessage("That is the end of the program.");
      return;
    }
    const next = applyAction(robotRef.current, action);
    robotRef.current = next;
    setRobot({ ...next });
    executedRef.current += 1;
    if (goalMet(next, level, usedLoopRef.current)) {
      completeLevel();
    }
  }

  const robotRotate = robot.dir * 90;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-spark-dark">
            Block Coding Lab
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold">
            Snap blocks. Move the robot.
          </h2>
          <p className="mt-1 max-w-xl text-[12px] leading-relaxed text-ink-muted">
            Build a program on the left, then run it on the grid. Classes are
            kid-friendly and work on touch screens.
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-spark-dark/20 bg-spark-yellow/10 px-3 py-2 text-[11px] font-semibold text-ink">
          <Trophy className="h-4 w-4 text-spark-dark" />
          {completed.length}/{levels.length} stars
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {levels.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => chooseLevel(index)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-[10.5px] font-semibold transition-colors",
              index === levelIndex
                ? "border-ink bg-ink text-white"
                : "border-ink/10 bg-white text-ink-muted hover:border-spark-dark/40 hover:text-ink",
            )}
          >
            {completed.includes(item.id) && (
              <Star className="h-3 w-3 fill-spark-yellow text-spark-dark" />
            )}
            {item.id}. {item.name}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
          <div className="flex items-center justify-between border-b border-ink/[0.07] px-4 py-3">
            <p className="font-display text-sm font-semibold">Block workspace</p>
            <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-muted/60">
              {level.name}
            </span>
          </div>
          <div ref={blocklyRef} className="h-[430px] w-full" />
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-ink/10 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-sm font-semibold">Robot grid</p>
              <div className="flex items-center gap-2 text-[10px] font-semibold text-ink-muted">
                <span
                  className={cn(
                    "inline-flex h-2.5 w-2.5 rounded-full",
                    robot.led ? "bg-emerald-500" : "bg-ink/20",
                  )}
                />
                LED {robot.led ? "on" : "off"}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={runProgram}
                disabled={running}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-ink px-3 py-2.5 text-[11px] font-bold text-white transition-colors hover:bg-spark-dark disabled:opacity-60"
              >
                <Play className="h-3.5 w-3.5 fill-current" /> Run
              </button>
              <button
                type="button"
                onClick={stepProgram}
                disabled={running}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-ink/10 px-3 py-2.5 text-[11px] font-bold text-ink transition-colors hover:bg-warm disabled:opacity-60"
              >
                <SkipForward className="h-3.5 w-3.5" /> Step
              </button>
              <button
                type="button"
                onClick={() => resetRobot()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-ink/10 px-3 py-2.5 text-[11px] font-bold text-ink-muted transition-colors hover:bg-warm hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>

            <div className="relative mt-4 aspect-square w-full overflow-hidden rounded-2xl border border-ink/10 bg-[#f4ecd8]">
              <div className="grid h-full w-full grid-cols-8 grid-rows-8">
                {Array.from({ length: SIZE * SIZE }).map((_, index) => {
                  const r = Math.floor(index / SIZE);
                  const c = index % SIZE;
                  const isWall = walls.has(keyOf(r, c));
                  return (
                    <div
                      key={`${r}-${c}`}
                      className={cn(
                        "border border-white/30",
                        isWall
                          ? "bg-ink"
                          : (r + c) % 2 === 0
                            ? "bg-[#fbf6e8]"
                            : "bg-[#ede0bd]",
                      )}
                    >
                      {level.star && level.star[0] === r && level.star[1] === c && (
                        <span className="flex h-full w-full items-center justify-center text-[clamp(0.9rem,2.4vw,1.6rem)]">
                          ⭐
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div
                className="pointer-events-none absolute left-0 top-0 flex h-[12.5%] w-[12.5%] items-center justify-center transition-transform duration-300 ease-out"
                style={{ transform: `translate(${robot.c * 100}%, ${robot.r * 100}%)` }}
              >
                <span
                  className="flex h-[78%] w-[78%] items-center justify-center rounded-full bg-ink text-spark-yellow shadow-lg transition-transform duration-300"
                  style={{ transform: `rotate(${robotRotate}deg)` }}
                >
                  <Bot className="h-1/2 w-1/2" />
                </span>
              </div>
            </div>

            <p className="mt-3 flex items-start gap-2 rounded-xl bg-warm/70 px-3 py-2.5 text-[11px] leading-relaxed text-ink-muted">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-spark-dark" />
              {message}
            </p>
          </div>

          <details className="group rounded-2xl border border-ink/10 bg-white">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 font-display text-sm font-semibold">
              Generated Arduino-style code
              <ChevronDown className="h-4 w-4 text-ink-muted transition-transform group-open:rotate-180" />
            </summary>
            <pre className="overflow-x-auto border-t border-ink/[0.07] bg-[#1b1b1b] p-4 text-[11px] leading-relaxed text-spark-light">
              <code>{pseudo}</code>
            </pre>
          </details>
        </div>
      </div>
    </div>
  );
}
