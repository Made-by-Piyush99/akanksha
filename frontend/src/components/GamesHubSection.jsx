import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Gamepad2,
  Sparkles,
  RotateCcw,
  Trophy,
  Heart,
  Gift,
  Cake,
  PartyPopper,
  Music,
  Star,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import { resolveMediaUrl } from '../lib/api';

/* =========================================================
 * Game 1: Balloon Pop Dash (20-second mobile tap challenge)
 * ========================================================= */
const BALLOON_COLORS = ['#e06d78', '#f4a261', '#84a59d', '#8b6bb7', '#e9c46a'];

function BalloonPopGame({ onWinConfetti }) {
  const [phase, setPhase] = useState('idle'); // idle | playing | finished
  const [timeLeft, setTimeLeft] = useState(20);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [balloons, setBalloons] = useState([]);
  const nextIdRef = useRef(1);

  const startRound = () => {
    setScore(0);
    setTimeLeft(20);
    setBalloons([]);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return undefined;

    const countdown = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(countdown);
          setPhase('finished');
          onWinConfetti?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const spawner = setInterval(() => {
      const id = nextIdRef.current++;
      const isGolden = id % 5 === 0;
      const newBalloon = {
        id,
        x: 8 + Math.random() * 76,
        y: 108,
        speed: isGolden ? 1.55 : 0.9 + Math.random() * 0.75,
        color: isGolden ? '#f4b942' : BALLOON_COLORS[id % BALLOON_COLORS.length],
        isGolden,
      };
      setBalloons((prev) => [...prev.slice(-12), newBalloon]);
    }, 520);

    const mover = setInterval(() => {
      setBalloons((prev) =>
        prev
          .map((b) => ({ ...b, y: b.y - b.speed * 2.2 }))
          .filter((b) => b.y > -24)
      );
    }, 50);

    return () => {
      clearInterval(countdown);
      clearInterval(spawner);
      clearInterval(mover);
    };
  }, [phase, onWinConfetti]);

  useEffect(() => {
    if (phase === 'finished') {
      setBestScore((prev) => Math.max(prev, score));
    }
  }, [phase, score]);

  const popBalloon = (id, isGolden) => {
    if (phase !== 'playing') return;
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(15);
    }
    setScore((s) => s + (isGolden ? 3 : 1));
    setBalloons((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-3">
          <span
            className="font-mono-num rounded-full px-3.5 py-1 text-xs font-semibold"
            style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
          >
            Score: {score}
          </span>
          <span
            className="font-mono-num rounded-full border px-3.5 py-1 text-xs font-semibold"
            style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-ink)' }}
          >
            Time: {timeLeft}s
          </span>
        </div>
        {bestScore > 0 && (
          <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--brand-muted)' }}>
            <Trophy className="h-3.5 w-3.5" style={{ color: 'var(--brand-primary)' }} />
            Best: {bestScore}
          </span>
        )}
      </div>

      <div
        className="relative h-72 w-full overflow-hidden rounded-2xl border select-none sm:h-80"
        style={{
          backgroundColor: 'var(--brand-bg)',
          borderColor: 'var(--brand-border)',
          touchAction: 'manipulation',
        }}
      >
        {phase === 'idle' && (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <p className="font-display mb-2 text-2xl font-semibold">Balloon Pop Dash</p>
            <p className="mb-5 max-w-sm text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--brand-muted)' }}>
              Tap the rising balloons before they float away! Golden star balloons give +3 bonus
              points.
            </p>
            <button
              type="button"
              onClick={startRound}
              className="min-h-11 cursor-pointer rounded-full px-6 py-2.5 text-sm font-semibold shadow-sm transition hover:opacity-95"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
            >
              Start 20s Game
            </button>
          </div>
        )}

        {phase === 'playing' &&
          balloons.map((b) => (
            <button
              key={b.id}
              type="button"
              onPointerDown={() => popBalloon(b.id, b.isGolden)}
              aria-label={b.isGolden ? 'Pop golden bonus balloon (+3)' : 'Pop balloon (+1)'}
              className="absolute flex h-16 w-14 -translate-x-1/2 cursor-pointer items-center justify-center focus-visible:outline-none"
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                touchAction: 'manipulation',
              }}
            >
              <svg width="50" height="68" viewBox="0 0 60 82" fill="none">
                <ellipse cx="30" cy="27" rx="22" ry="26" fill={b.color} />
                <ellipse cx="22" cy="18" rx="4.5" ry="8" fill="#ffffff" fillOpacity="0.4" />
                {b.isGolden && (
                  <text
                    x="30"
                    y="32"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="14"
                    fontWeight="bold"
                  >
                    ★
                  </text>
                )}
                <path d="M27 53 L33 53 L30 57 Z" fill={b.color} />
                <path
                  d="M30 57 Q 25 68, 31 80"
                  stroke="var(--brand-muted)"
                  strokeOpacity="0.5"
                  strokeWidth="1.5"
                />
              </svg>
            </button>
          ))}

        {phase === 'finished' && (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <Trophy className="mb-3 h-10 w-10" style={{ color: 'var(--brand-primary)' }} />
            <p className="font-display mb-1 text-2xl font-semibold">Time&apos;s Up!</p>
            <p className="mb-5 text-sm" style={{ color: 'var(--brand-muted)' }}>
              You popped <strong style={{ color: 'var(--brand-primary)' }}>{score}</strong>{' '}
              birthday points!
            </p>
            <button
              type="button"
              onClick={startRound}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold shadow-sm"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
 * Game 2: Memory Match (Flip Card Game — photos or icons)
 * ========================================================= */
const FALLBACK_PAIRS = [
  { key: 'cake', label: 'Cake', Icon: Cake },
  { key: 'gift', label: 'Gift', Icon: Gift },
  { key: 'heart', label: 'Love', Icon: Heart },
  { key: 'party', label: 'Party', Icon: PartyPopper },
  { key: 'music', label: 'Music', Icon: Music },
  { key: 'star', label: 'Wish', Icon: Star },
];

function buildDeck(photos) {
  const usablePhotos = (photos || []).slice(0, 6);
  const items =
    usablePhotos.length === 6
      ? usablePhotos.map((p) => ({
          pairKey: `photo-${p.id}`,
          label: p.title,
          imageUrl: resolveMediaUrl(p.imageUrl),
        }))
      : FALLBACK_PAIRS.map((item) => ({
          pairKey: item.key,
          label: item.label,
          Icon: item.Icon,
        }));

  const doubled = [...items, ...items].map((card, idx) => ({
    ...card,
    uid: `${card.pairKey}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
  }));

  for (let i = doubled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

function MemoryMatchGame({ photos, onWinConfetti }) {
  const shouldReduceMotion = useReducedMotion();
  const [deck, setDeck] = useState(() => buildDeck(photos));
  const [flippedIds, setFlippedIds] = useState([]);
  const [matchedKeys, setMatchedKeys] = useState([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const totalPairs = 6;
  const isComplete = matchedKeys.length === totalPairs;

  const resetGame = () => {
    setDeck(buildDeck(photos));
    setFlippedIds([]);
    setMatchedKeys([]);
    setMoves(0);
    setLocked(false);
  };

  useEffect(() => {
    resetGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos?.length]);

  const handleCardTap = (card) => {
    if (locked) return;
    if (flippedIds.includes(card.uid) || matchedKeys.includes(card.pairKey)) return;

    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstId, secondId] = nextFlipped;
      const firstCard = deck.find((c) => c.uid === firstId);
      const secondCard = deck.find((c) => c.uid === secondId);

      if (firstCard && secondCard && firstCard.pairKey === secondCard.pairKey) {
        const nextMatched = [...matchedKeys, firstCard.pairKey];
        setMatchedKeys(nextMatched);
        setFlippedIds([]);
        if (nextMatched.length === totalPairs) {
          onWinConfetti?.();
        }
      } else {
        setLocked(true);
        setTimeout(() => {
          setFlippedIds([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span
            className="font-mono-num rounded-full px-3.5 py-1 font-semibold"
            style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
          >
            Matches: {matchedKeys.length}/{totalPairs}
          </span>
          <span
            className="font-mono-num rounded-full border px-3.5 py-1 font-semibold"
            style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-ink)' }}
          >
            Moves: {moves}
          </span>
        </div>

        <button
          type="button"
          onClick={resetGame}
          className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition hover:opacity-80"
          style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-ink)' }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Shuffle
        </button>
      </div>

      {isComplete ? (
        <div
          className="rounded-2xl border p-8 text-center"
          style={{ backgroundColor: 'var(--brand-bg)', borderColor: 'var(--brand-border)' }}
        >
          <Sparkles className="mx-auto mb-3 h-9 w-9" style={{ color: 'var(--brand-primary)' }} />
          <p className="font-display mb-1 text-2xl font-semibold">Perfect Memory!</p>
          <p className="mb-5 text-sm" style={{ color: 'var(--brand-muted)' }}>
            You matched all {totalPairs} pairs in {moves} moves!
          </p>
          <button
            type="button"
            onClick={resetGame}
            className="min-h-11 cursor-pointer rounded-full px-6 py-2.5 text-sm font-semibold shadow-sm"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
          >
            Play Again
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
          {deck.map((card) => {
            const isUp =
              flippedIds.includes(card.uid) || matchedKeys.includes(card.pairKey);
            const Icon = card.Icon;
            return (
              <motion.button
                key={card.uid}
                type="button"
                onClick={() => handleCardTap(card)}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
                aria-label={isUp ? card.label : 'Hidden memory card'}
                aria-pressed={isUp}
                className="relative flex aspect-square min-h-[72px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2"
                style={{
                  backgroundColor: isUp ? 'var(--brand-surface)' : 'var(--brand-soft)',
                  borderColor: matchedKeys.includes(card.pairKey)
                    ? 'var(--brand-primary)'
                    : 'var(--brand-border)',
                }}
              >
                {isUp ? (
                  card.imageUrl ? (
                    <img
                      src={card.imageUrl}
                      alt={card.label}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 p-1">
                      <Icon className="h-7 w-7 sm:h-8 sm:w-8" style={{ color: 'var(--brand-primary)' }} />
                      <span className="text-[11px] font-semibold" style={{ color: 'var(--brand-ink)' }}>
                        {card.label}
                      </span>
                    </div>
                  )
                ) : (
                  <Sparkles className="h-5 w-5 opacity-60" style={{ color: 'var(--brand-primary)' }} />
                )}
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* =========================================================
 * Game 3: Birthday Trivia Quiz (Admin Editable!)
 * ========================================================= */
function BirthdayQuizGame({ questions = [], onWinConfetti }) {
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedback, setFeedback] = useState(null); // { correct: bool, message: string }
  const [score, setScore] = useState(0);
  const [answeredOnceWrong, setAnsweredOnceWrong] = useState(false);
  const [finished, setFinished] = useState(false);

  const safeQuestions = useMemo(() => questions || [], [questions]);
  const current = safeQuestions[index];

  const restartQuiz = () => {
    setIndex(0);
    setSelectedOption(null);
    setFeedback(null);
    setScore(0);
    setAnsweredOnceWrong(false);
    setFinished(false);
  };

  if (safeQuestions.length === 0) {
    return (
      <div
        className="rounded-2xl border p-6 text-center text-sm"
        style={{ backgroundColor: 'var(--brand-bg)', borderColor: 'var(--brand-border)', color: 'var(--brand-muted)' }}
      >
        No quiz questions added yet. Add custom questions from the Admin Dashboard!
      </div>
    );
  }

  const chooseOption = (optIdx) => {
    if (feedback?.correct) return;
    setSelectedOption(optIdx);

    if (optIdx === current.correctIndex) {
      if (!answeredOnceWrong) {
        setScore((s) => s + 1);
      }
      setFeedback({
        correct: true,
        message: current.funFact || 'Spot on! You know it!',
      });
    } else {
      setAnsweredOnceWrong(true);
      setFeedback({
        correct: false,
        message: 'Haha, close! Give it another tap!',
      });
    }
  };

  const nextQuestion = () => {
    if (index + 1 >= safeQuestions.length) {
      setFinished(true);
      onWinConfetti?.();
    } else {
      setIndex((i) => i + 1);
      setSelectedOption(null);
      setFeedback(null);
      setAnsweredOnceWrong(false);
    }
  };

  if (finished) {
    return (
      <div
        className="rounded-2xl border p-8 text-center"
        style={{ backgroundColor: 'var(--brand-bg)', borderColor: 'var(--brand-border)' }}
      >
        <Trophy className="mx-auto mb-3 h-10 w-10" style={{ color: 'var(--brand-primary)' }} />
        <p className="font-display mb-1 text-2xl font-semibold">Quiz Complete!</p>
        <p className="mb-5 text-sm" style={{ color: 'var(--brand-muted)' }}>
          First-try score: <strong style={{ color: 'var(--brand-primary)' }}>{score}</strong> /{' '}
          {safeQuestions.length}
        </p>
        <button
          type="button"
          onClick={restartQuiz}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold shadow-sm"
          style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
        >
          <RotateCcw className="h-4 w-4" />
          Retake Quiz
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-medium" style={{ color: 'var(--brand-muted)' }}>
        <span className="inline-flex items-center gap-1.5">
          <HelpCircle className="h-4 w-4" style={{ color: 'var(--brand-primary)' }} />
          Question {index + 1} of {safeQuestions.length}
        </span>
        <span className="font-mono-num">Score: {score}</span>
      </div>

      <div
        className="rounded-2xl border p-5 sm:p-6"
        style={{ backgroundColor: 'var(--brand-bg)', borderColor: 'var(--brand-border)' }}
      >
        <h3 className="font-display mb-4 text-lg font-semibold sm:text-xl">{current.question}</h3>

        <div className="space-y-2.5">
          {current.options.map((opt, optIdx) => {
            const isSelected = selectedOption === optIdx;
            const isCorrectChoice = feedback?.correct && optIdx === current.correctIndex;
            const isWrongChoice = !feedback?.correct && isSelected && feedback !== null;

            return (
              <button
                key={optIdx}
                type="button"
                onClick={() => chooseOption(optIdx)}
                className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2"
                style={{
                  backgroundColor: isCorrectChoice
                    ? 'var(--brand-soft)'
                    : isWrongChoice
                    ? '#fff1f2'
                    : 'var(--brand-surface)',
                  borderColor: isCorrectChoice
                    ? 'var(--brand-primary)'
                    : isWrongChoice
                    ? '#fda4af'
                    : 'var(--brand-border)',
                  color: 'var(--brand-ink)',
                }}
              >
                <span>{opt}</span>
                {isCorrectChoice && (
                  <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--brand-primary)' }} />
                )}
              </button>
            );
          })}
        </div>

        {feedback && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: 'var(--brand-border)' }}>
            <p
              className="text-xs font-medium sm:text-sm"
              style={{ color: feedback.correct ? 'var(--brand-primary)' : '#be123c' }}
            >
              {feedback.message}
            </p>
            {feedback.correct && (
              <button
                type="button"
                onClick={nextQuestion}
                className="min-h-10 cursor-pointer rounded-full px-5 py-2 text-xs font-semibold shadow-xs"
                style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
              >
                {index + 1 >= safeQuestions.length ? 'Finish Quiz' : 'Next Question'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
 * Main GamesHubSection Wrapper
 * ========================================================= */
const GAME_TABS = [
  { id: 'balloon', label: 'Balloon Pop' },
  { id: 'memory', label: 'Memory Match' },
  { id: 'quiz', label: 'Birthday Quiz' },
];

export function GamesHubSection({ photos, quizQuestions, onWinConfetti }) {
  const [activeGame, setActiveGame] = useState('balloon');

  return (
    <section aria-labelledby="games-heading" className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <div
        className="rounded-3xl border p-5 shadow-sm sm:p-10"
        style={{
          backgroundColor: 'var(--brand-surface)',
          borderColor: 'var(--brand-border)',
        }}
      >
        <div className="mb-6 text-center">
          <div
            className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider"
            style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand-primary)' }}
          >
            <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Birthday Play Zone</span>
          </div>
          <h2 id="games-heading" className="font-display text-3xl font-semibold sm:text-4xl">
            Mini Birthday Games
          </h2>
          <p className="mt-2 text-xs sm:text-sm" style={{ color: 'var(--brand-muted)' }}>
            Play on phone or desktop — tap balloons, match cards, and try the birthday quiz!
          </p>
        </div>

        {/* Mobile-friendly scrollable / wrapping game switcher */}
        <div
          role="tablist"
          aria-label="Choose a mini game"
          className="mb-6 grid grid-cols-3 gap-2 rounded-2xl border p-1.5"
          style={{ backgroundColor: 'var(--brand-bg)', borderColor: 'var(--brand-border)' }}
        >
          {GAME_TABS.map((tab) => {
            const active = activeGame === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveGame(tab.id)}
                className="min-h-11 cursor-pointer rounded-xl px-2 py-2 text-xs font-semibold transition sm:text-sm"
                style={{
                  backgroundColor: active ? 'var(--brand-primary)' : 'transparent',
                  color: active ? 'var(--brand-on-primary)' : 'var(--brand-ink)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeGame === 'balloon' && <BalloonPopGame onWinConfetti={onWinConfetti} />}
        {activeGame === 'memory' && (
          <MemoryMatchGame photos={photos} onWinConfetti={onWinConfetti} />
        )}
        {activeGame === 'quiz' && (
          <BirthdayQuizGame questions={quizQuestions} onWinConfetti={onWinConfetti} />
        )}
      </div>
    </section>
  );
}
