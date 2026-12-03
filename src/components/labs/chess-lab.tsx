"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Chess,
  type Color,
  type Move,
  type PieceSymbol,
  type Square,
} from "chess.js";
import {
  Bot,
  Crown,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Undo2,
  User,
} from "lucide-react";
import { cn } from "@/src/lib/utils";

const PIECE_NAMES: Record<PieceSymbol, string> = {
  p: "Pawn",
  n: "Knight",
  b: "Bishop",
  r: "Rook",
  q: "Queen",
  k: "King",
};

const PIECE_HELP: Record<PieceSymbol, string> = {
  p: "Pawns move forward one square (two on their first move) and capture diagonally.",
  n: "Knights jump in an L-shape: two squares one way, then one square across.",
  b: "Bishops slide diagonally as far as they like.",
  r: "Rooks slide in straight lines — up, down, left or right.",
  q: "Queens slide in straight lines or diagonals. She is the most powerful piece.",
  k: "Kings move one square in any direction. Keep your king safe!",
};

const PIECES: Record<string, string> = {
  wp: "♙",
  wn: "♘",
  wb: "♗",
  wr: "♖",
  wq: "♕",
  wk: "♔",
  bp: "♟",
  bn: "♞",
  bb: "♝",
  br: "♜",
  bq: "♛",
  bk: "♚",
};

const VALUES: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

type Difficulty = "easy" | "medium";

function symbol(color: Color, type: PieceSymbol) {
  return PIECES[`${color}${type}`] ?? "";
}

function moveTo(cg: Chess, move: Move) {
  return cg.move({
    from: move.from,
    to: move.to,
    ...(move.promotion ? { promotion: move.promotion } : {}),
  });
}

function pickComputerMove(cg: Chess, difficulty: Difficulty): Move | null {
  const moves = cg.moves({ verbose: true }) as Move[];
  if (!moves.length) return null;
  if (difficulty === "easy") {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const scored = moves.map((move) => {
    let score = move.captured ? VALUES[move.captured] : 0;
    if (move.san.includes("#")) score += 100;
    else if (move.san.includes("+")) score += 2;
    if (move.promotion) score += 8;
    score += Math.random() * 0.25;
    return { move, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].move;
}

function pickHint(cg: Chess): Move | null {
  const moves = cg.moves({ verbose: true }) as Move[];
  if (!moves.length) return null;
  const scored = moves.map((move) => ({
    move,
    score:
      (move.captured ? VALUES[move.captured] : 0) +
      (move.san.includes("#") ? 100 : move.san.includes("+") ? 3 : 0),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored[0].move;
}

export function ChessLab() {
  const [positions, setPositions] = useState<string[]>(() => [
    new Chess().fen(),
  ]);
  const [playerSide, setPlayerSide] = useState<Color>("w");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [selected, setSelected] = useState<Square | null>(null);
  const [hint, setHint] = useState<{ from: Square; to: Square } | null>(null);
  const [thinking, setThinking] = useState(false);
  const [message, setMessage] = useState(
    "Tap a piece to learn how it moves, then make your move!",
  );

  const fen = positions[positions.length - 1];
  const game = useMemo(() => new Chess(fen), [fen]);
  const legalMoves = useMemo(
    () =>
      selected
        ? (game.moves({ square: selected, verbose: true }) as Move[])
        : [],
    [game, selected],
  );

  const history = useMemo(() => game.history({ verbose: true }) as Move[], [game]);

  const playerCaptures = useMemo(
    () =>
      history
        .filter((move) => move.color === playerSide && move.captured)
        .map((move) => ({
          color: (move.color === "w" ? "b" : "w") as Color,
          type: move.captured as PieceSymbol,
        })),
    [history, playerSide],
  );

  const computerCaptures = useMemo(
    () =>
      history
        .filter((move) => move.color !== playerSide && move.captured)
        .map((move) => ({
          color: (move.color === "w" ? "b" : "w") as Color,
          type: move.captured as PieceSymbol,
        })),
    [history, playerSide],
  );

  const status = useMemo(() => {
    if (game.isCheckmate()) {
      const winner = game.turn() === "w" ? "Black" : "White";
      return {
        tone: "win",
        text: `Checkmate! ${winner} wins. Great game!`,
      };
    }
    if (game.isDraw() || game.isStalemate()) {
      return { tone: "draw", text: "Draw! Nobody wins — nice and even." };
    }
    if (game.inCheck()) {
      return { tone: "check", text: "Check! Protect your king." };
    }
    if (thinking || game.turn() !== playerSide) {
      return { tone: "wait", text: "The computer is thinking…" };
    }
    return { tone: "turn", text: "Your turn — tap a piece to move." };
  }, [game, playerSide, thinking]);

  useEffect(() => {
    if (game.isGameOver()) {
      setThinking(false);
      return;
    }
    if (game.turn() === playerSide) {
      setThinking(false);
      return;
    }

    setThinking(true);
    const timer = window.setTimeout(() => {
      const cg = new Chess(fen);
      const move = pickComputerMove(cg, difficulty);
      if (move) {
        moveTo(cg, move);
        setPositions((current) => [...current, cg.fen()]);
      }
      setThinking(false);
    }, 520);

    return () => window.clearTimeout(timer);
  }, [fen, game, playerSide, difficulty]);

  function startNew(side: Color = playerSide) {
    const fresh = new Chess();
    setPlayerSide(side);
    setPositions([fresh.fen()]);
    setSelected(null);
    setHint(null);
    setThinking(false);
    setMessage(
      side === "w"
        ? "You are White. Play the first move!"
        : "You are Black. The computer plays White first.",
    );
  }

  function undo() {
    if (positions.length <= 1) return;
    const next = [...positions];
    next.pop();
    while (next.length > 1) {
      const check = new Chess(next[next.length - 1]);
      if (check.turn() === playerSide) break;
      next.pop();
    }
    setPositions(next);
    setSelected(null);
    setHint(null);
    setMessage("Move undone. Pick it up from here.");
  }

  function makeMove(move: Move) {
    const cg = new Chess(fen);
    const result = moveTo(cg, move);
    if (!result) {
      setMessage("That move is not allowed. Try a highlighted square.");
      return;
    }
    setPositions((current) => [...current, cg.fen()]);
    setSelected(null);
    setHint(null);
    if (cg.isCheckmate()) {
      setMessage(
        `Checkmate! ${cg.turn() === "w" ? "Black" : "White"} wins.`,
      );
    } else if (cg.inCheck()) {
      setMessage("Check! You put the king in danger.");
    } else {
      setMessage(
        result.captured
          ? `Nice! You captured the ${PIECE_NAMES[result.captured]}.`
          : "Good move. Keep going!",
      );
    }
  }

  function handleSquare(square: Square) {
    if (game.isGameOver()) return;
    if (game.turn() !== playerSide) {
      setMessage("Wait for the computer, then it is your turn.");
      return;
    }

    const piece = game.get(square);
    if (selected) {
      const legal = legalMoves.find((move) => move.to === square);
      if (legal) {
        makeMove(legal);
        return;
      }
    }

    if (piece && piece.color === playerSide) {
      setSelected(square);
      setHint(null);
      setMessage(`${PIECE_NAMES[piece.type]}: ${PIECE_HELP[piece.type]}`);
      return;
    }

    if (piece && piece.color !== playerSide) {
      setMessage("That piece belongs to the computer. Pick one of yours.");
      return;
    }

    setSelected(null);
    setMessage("Pick a piece with a dot or ring around it.");
  }

  function giveHint() {
    if (game.isGameOver()) return;
    if (game.turn() !== playerSide) {
      setMessage("The computer is moving. A hint will come next turn.");
      return;
    }
    const move = pickHint(game);
    if (!move) return;
    setSelected(move.from);
    setHint({ from: move.from, to: move.to });
    const piece = game.get(move.from);
    setMessage(
      `Hint: move the ${piece ? PIECE_NAMES[piece.type] : "piece"} from ${move.from} to ${move.to}.`,
    );
  }

  const files =
    playerSide === "w"
      ? ["a", "b", "c", "d", "e", "f", "g", "h"]
      : ["h", "g", "f", "e", "d", "c", "b", "a"];
  const ranks =
    playerSide === "w"
      ? [8, 7, 6, 5, 4, 3, 2, 1]
      : [1, 2, 3, 4, 5, 6, 7, 8];
  const squares = ranks.flatMap((rank) =>
    files.map((file) => `${file}${rank}` as Square),
  );

  const selectedPiece = selected ? game.get(selected) : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-spark-dark">
            Chess Game Lab for Kids
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold">
            Play, learn and think ahead.
          </h2>
          <p className="mt-1 max-w-xl text-[12px] leading-relaxed text-ink-muted">
            Tap a piece to see its name and how it moves. Dots show safe moves
            and rings show captures. Have fun!
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-spark-dark/20 bg-spark-yellow/10 px-3 py-2 text-[11px] font-semibold text-ink">
          <Crown className="h-4 w-4 text-spark-dark" />
          {playerCaptures.length} captured
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
        <div className="rounded-2xl border border-ink/10 bg-white p-3 sm:p-4">
          <div
            className={cn(
              "rounded-xl px-3 py-2.5 text-[11.5px] font-semibold",
              status.tone === "win" && "bg-spark-yellow/25 text-ink",
              status.tone === "check" && "bg-red-50 text-red-700",
              status.tone === "draw" && "bg-warm text-ink-muted",
              status.tone === "wait" && "bg-warm text-ink-muted",
              status.tone === "turn" && "bg-emerald-50 text-emerald-800",
            )}
          >
            {status.text}
          </div>

          <div className="mx-auto mt-3 w-full max-w-[560px]">
            <div className="overflow-hidden rounded-2xl border-2 border-ink/80 shadow-[0_18px_40px_-24px_rgba(17,17,17,0.6)]">
              <div className="grid aspect-square w-full grid-cols-8 grid-rows-8">
                {squares.map((square) => {
                  const piece = game.get(square);
                  const isSelected = selected === square;
                  const isLegal = legalMoves.some((move) => move.to === square);
                  const isHint =
                    hint && (hint.from === square || hint.to === square);
                  const isLight =
                    (files.indexOf(square[0]) + ranks.indexOf(Number(square[1]))) %
                      2 ===
                    0;
                  return (
                    <button
                      key={square}
                      type="button"
                      onClick={() => handleSquare(square)}
                      title={
                        piece
                          ? `${PIECE_NAMES[piece.type]} — ${PIECE_HELP[piece.type]}`
                          : square
                      }
                      className={cn(
                        "relative flex items-center justify-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink",
                        isLight ? "bg-[#f8e8c4]" : "bg-[#b9824c]",
                        isSelected && "ring-4 ring-inset ring-ink/60",
                        isHint && "ring-4 ring-inset ring-emerald-500",
                      )}
                      aria-label={
                        piece
                          ? `${piece.color === "w" ? "White" : "Black"} ${PIECE_NAMES[piece.type]} on ${square}`
                          : `Empty square ${square}`
                      }
                    >
                      {piece && (
                        <span
                          className={cn(
                            "select-none leading-none drop-shadow-[0_2px_1px_rgba(0,0,0,0.25)]",
                            "text-[clamp(1.35rem,5.4vw,2.9rem)]",
                            piece.color === "w" ? "text-white" : "text-ink",
                          )}
                          style={{
                            textShadow:
                              piece.color === "w"
                                ? "0 0 2px rgba(0,0,0,0.55)"
                                : "0 1px 0 rgba(255,255,255,0.35)",
                          }}
                        >
                          {symbol(piece.color, piece.type)}
                        </span>
                      )}

                      {isLegal && (
                        <span
                          className={cn(
                            "pointer-events-none absolute rounded-full",
                            piece
                              ? "inset-1 border-[3px] border-emerald-500/80"
                              : "h-2.5 w-2.5 bg-emerald-600/70 sm:h-3 sm:w-3",
                          )}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => startNew(playerSide)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2.5 text-[11px] font-bold text-white transition-colors hover:bg-spark-dark"
            >
              <RotateCcw className="h-3.5 w-3.5" /> New game
            </button>
            <button
              type="button"
              onClick={undo}
              disabled={positions.length <= 1}
              className="inline-flex items-center gap-1.5 rounded-xl border border-ink/10 px-3.5 py-2.5 text-[11px] font-bold text-ink-muted transition-colors hover:bg-warm hover:text-ink disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" /> Undo
            </button>
            <button
              type="button"
              onClick={giveHint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-spark-dark/30 bg-spark-yellow/15 px-3.5 py-2.5 text-[11px] font-bold text-ink transition-colors hover:bg-spark-yellow/30"
            >
              <Lightbulb className="h-3.5 w-3.5 text-spark-dark" /> Hint
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-ink/10 bg-white p-4">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-muted/60">
              Piece tip
            </p>
            {selectedPiece ? (
              <div className="mt-2">
                <p className="flex items-center gap-2 font-display text-base font-semibold">
                  <span className="text-2xl">
                    {symbol(selectedPiece.color, selectedPiece.type)}
                  </span>
                  {PIECE_NAMES[selectedPiece.type]}
                </p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-muted">
                  {PIECE_HELP[selectedPiece.type]}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-[11.5px] leading-relaxed text-ink-muted">
                Tap any piece on the board to see what it is called and how it
                moves.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-ink/10 bg-white p-4">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-muted/60">
              Your side
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["w", "b"] as const).map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => startNew(side)}
                  className={cn(
                    "inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-[11px] font-bold transition-colors",
                    playerSide === side
                      ? "border-ink bg-ink text-white"
                      : "border-ink/10 text-ink-muted hover:bg-warm hover:text-ink",
                  )}
                >
                  {side === "w" ? (
                    <User className="h-3.5 w-3.5" />
                  ) : (
                    <Bot className="h-3.5 w-3.5" />
                  )}
                  {side === "w" ? "White" : "Black"}
                </button>
              ))}
            </div>

            <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-muted/60">
              Computer
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["easy", "medium"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setDifficulty(mode);
                    setMessage(
                      mode === "easy"
                        ? "Easy mode: the computer picks a random move."
                        : "Medium mode: the computer tries to grab your pieces.",
                    );
                  }}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-[11px] font-bold capitalize transition-colors",
                    difficulty === mode
                      ? "border-spark-dark/40 bg-spark-yellow/20 text-ink"
                      : "border-ink/10 text-ink-muted hover:bg-warm hover:text-ink",
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-ink/10 bg-white p-4">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-muted/60">
              Captured pieces
            </p>
            <div className="mt-2">
              <p className="text-[10px] font-semibold text-ink-muted">
                You captured
              </p>
              <div className="mt-1 flex min-h-8 flex-wrap gap-0.5 rounded-lg bg-warm/70 px-2 py-1 text-[20px] leading-none">
                {playerCaptures.length
                  ? playerCaptures.map((piece, index) => (
                      <span
                        key={`${piece.color}${piece.type}-${index}`}
                        className={piece.color === "w" ? "text-white" : "text-ink"}
                        style={{
                          textShadow:
                            piece.color === "w"
                              ? "0 0 2px rgba(0,0,0,0.65)"
                              : "0 1px 0 rgba(255,255,255,0.3)",
                        }}
                      >
                        {symbol(piece.color, piece.type)}
                      </span>
                    ))
                  : "—"}
              </div>
            </div>
            <div className="mt-2">
              <p className="text-[10px] font-semibold text-ink-muted">
                Computer captured
              </p>
              <div className="mt-1 flex min-h-8 flex-wrap gap-0.5 rounded-lg bg-warm/70 px-2 py-1 text-[20px] leading-none">
                {computerCaptures.length
                  ? computerCaptures.map((piece, index) => (
                      <span
                        key={`${piece.color}${piece.type}-${index}`}
                        className={piece.color === "w" ? "text-white" : "text-ink"}
                        style={{
                          textShadow:
                            piece.color === "w"
                              ? "0 0 2px rgba(0,0,0,0.65)"
                              : "0 1px 0 rgba(255,255,255,0.3)",
                        }}
                      >
                        {symbol(piece.color, piece.type)}
                      </span>
                    ))
                  : "—"}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-ink/10 bg-white p-4">
            <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-muted/60">
              <Sparkles className="h-3 w-3" /> Move history
            </p>
            <div className="mt-2 max-h-32 overflow-y-auto text-[11px] leading-relaxed text-ink-muted">
              {game.history().length ? (
                <ol className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                  {game.history().map((move, index) => (
                    <li key={`${move}-${index}`} className="flex gap-1.5">
                      <span className="w-6 shrink-0 text-right tabular-nums text-ink-muted/50">
                        {Math.floor(index / 2) + 1}.
                      </span>
                      <span className="font-semibold text-ink">{move}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p>No moves yet. You go first!</p>
              )}
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-ink-muted/70">
              {message}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
