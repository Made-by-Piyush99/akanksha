import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  RotateCcw,
  Trophy,
  Heart,
  Gift,
  Cake,
  PartyPopper,
  Music,
  Star,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { resolveMediaUrl } from '../lib/api';
import { StickerBadge } from './CuteDoodles';

const BALLOON_COLORS = ['#b23a52', '#e08ca0', '#d6a456', '#8d72a6', '#7fa699'];

function BalloonPopGame({ onWinConfetti }) {
  const [phase, setPhase] = useState('idle');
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
      setBalloons((prev) => [
        ...prev.slice(-12),
        {
          id,
          x: 10 + Math.random() * 78,
          y: 108,
          speed: isGolden ? 1.55 : 0.9 + Math.random() * 0.75,
          color: isGolden ? '#d6a456' : BALLOON_COLORS[id % BALLOON_COLORS.length],
          isGolden,
        },
      ]);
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span
            className="rounded-full border px-3 py-1 editorial-label text-[10px]"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border-accent, var(--brand-border))',
              color: 'var(--brand-primary)',
            }}
          >
            Score: {String(score).padStart(2, '0')}
          </span>
          <span
            className="rounded-full border px-3 py-1 editorial-label text-[10px]"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border)',
              color: 'var(--brand-ink)',
            }}
          >
            Time: {String(timeLeft).padStart(2, '0')}s
          </span>
        </div>
        {bestScore > 0 && (
          <span className="editorial-label inline-flex items-center gap-1 text-[10px]" style={{ color: 'var(--brand-muted)' }}>
            <Trophy className="h-3.5 w-3.5" style={{ color: 'var(--brand-primary)' }} />
            Best: {bestScore}
          </span>
        )}
      </div>

      <div
        data-no-hearts="true"
        className="keepsake-card relative h-72 w-full overflow-hidden rounded-3xl select-none sm:h-80"
        style={{
          touchAction: 'manipulation',
        }}
      >
        {phase === 'idle' && (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <p className="font-display mb-2 text-3xl font-medium italic">Balloon Pop Dash</p>
            <p className="mb-6 max-w-sm text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--brand-muted)' }}>
              Tap the rising balloons before they float away. Golden star balloons give +3 points ♡
            </p>
            <button
              type="button"
              onClick={startRound}
              className="min-h-11 cursor-pointer rounded-full px-7 py-2.5 editorial-label text-[10px] shadow-[0_8px_20px_-10px_rgba(178,58,82,0.5)] transition hover:opacity-92"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
            >
              Start 20s Round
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
              style={{ left: `${b.x}%`, top: `${b.y}%`, touchAction: 'manipulation' }}
            >
              <svg width="48" height="66" viewBox="0 0 60 82" fill="none">
                <ellipse cx="30" cy="27" rx="22" ry="26" fill={b.color} />
                <ellipse cx="22" cy="18" rx="4.5" ry="8" fill="#ffffff" fillOpacity="0.34" />
                {b.isGolden && (
                  <text x="30" y="32" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="bold">
                    ★
                  </text>
                )}
                <path d="M27 53 L33 53 L30 57 Z" fill={b.color} />
                <path d="M30 57 Q 25 68, 31 80" stroke="var(--brand-muted)" strokeOpacity="0.5" strokeWidth="1.3" />
              </svg>
            </button>
          ))}

        {phase === 'finished' && (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <Trophy className="mb-3 h-8 w-8" style={{ color: 'var(--brand-primary)' }} />
            <p className="font-display mb-1 text-3xl font-medium italic">Time&apos;s Up!</p>
            <p className="mb-6 text-sm" style={{ color: 'var(--brand-muted)' }}>
              Final score: <strong style={{ color: 'var(--brand-primary)' }}>{score}</strong> points
            </p>
            <button
              type="button"
              onClick={startRound}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-6 py-2.5 editorial-label text-[10px] transition hover:bg-[var(--brand-primary)] hover:text-[var(--brand-on-primary)]"
              style={{ borderColor: 'var(--brand-primary)', color: 'var(--brand-primary)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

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
    if (locked || flippedIds.includes(card.uid) || matchedKeys.includes(card.pairKey)) return;
    const nextFlipped = [...flippedIds, card.uid];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const firstCard = deck.find((c) => c.uid === nextFlipped[0]);
      const secondCard = deck.find((c) => c.uid === nextFlipped[1]);

      if (firstCard && secondCard && firstCard.pairKey === secondCard.pairKey) {
        const nextMatched = [...matchedKeys, firstCard.pairKey];
        setMatchedKeys(nextMatched);
        setFlippedIds([]);
        if (nextMatched.length === totalPairs) onWinConfetti?.();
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span
            className="rounded-full border px-3 py-1 editorial-label text-[10px]"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border-accent, var(--brand-border))',
              color: 'var(--brand-primary)',
            }}
          >
            Matches: {matchedKeys.length}/{totalPairs}
          </span>
          <span
            className="rounded-full border px-3 py-1 editorial-label text-[10px]"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border)',
              color: 'var(--brand-ink)',
            }}
          >
            Moves: {moves}
          </span>
        </div>
        <button
          type="button"
          onClick={resetGame}
          className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 editorial-label text-[10px] opacity-85 hover:opacity-100"
          style={{ borderColor: 'var(--brand-border)', color: 'var(--brand-ink)' }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Shuffle
        </button>
      </div>

      {isComplete ? (
        <div className="keepsake-card rounded-3xl p-10 text-center">
          <Sparkles className="mx-auto mb-3 h-7 w-7" style={{ color: 'var(--brand-primary)' }} />
          <p className="font-display mb-1 text-3xl font-medium italic">Perfect Memory!</p>
          <p className="mb-6 text-sm" style={{ color: 'var(--brand-muted)' }}>
            Matched all {totalPairs} pairs in {moves} moves ♡
          </p>
          <button
            type="button"
            onClick={resetGame}
            className="min-h-11 cursor-pointer rounded-full px-6 py-2.5 editorial-label text-[10px]"
            style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-on-primary)' }}
          >
            Play Again
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3">
          {deck.map((card) => {
            const isUp = flippedIds.includes(card.uid) || matchedKeys.includes(card.pairKey);
            const Icon = card.Icon;
            return (
              <motion.button
                key={card.uid}
                type="button"
                onClick={() => handleCardTap(card)}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                aria-label={isUp ? card.label : 'Hidden memory card'}
                aria-pressed={isUp}
                className="flex aspect-square min-h-[76px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2"
                style={{
                  backgroundColor: isUp ? 'var(--brand-surface)' : 'var(--brand-soft)',
                  borderColor: matchedKeys.includes(card.pairKey)
                    ? 'var(--brand-primary)'
                    : 'var(--brand-border)',
                }}
              >
                {isUp ? (
                  card.imageUrl ? (
                    <img src={card.imageUrl} alt={card.label} className="h-full w-full object-cover object-top" />
                  ) : (
                    <div className="flex flex-col items-center gap-1 p-1">
                      <Icon className="h-6 w-6 sm:h-7 sm:w-7" style={{ color: 'var(--brand-primary)' }} />
                      <span className="editorial-label text-[9px]" style={{ color: 'var(--brand-ink)' }}>
                        {card.label}
                      </span>
                    </div>
                  )
                ) : (
                  <span className="text-lg opacity-65" style={{ color: 'var(--brand-primary)' }}>
                    ♡
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function BirthdayQuizGame({ questions = [], onWinConfetti }) {
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedback, setFeedback] = useState(null);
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
        className="keepsake-card rounded-3xl p-8 text-center text-sm"
        style={{ color: 'var(--brand-muted)' }}
      >
        No quiz questions yet. Add custom trivia from the Admin panel.
      </div>
    );
  }

  const chooseOption = (optIdx) => {
    if (feedback?.correct) return;
    setSelectedOption(optIdx);

    if (optIdx === current.correctIndex) {
      if (!answeredOnceWrong) setScore((s) => s + 1);
      setFeedback({ correct: true, message: current.funFact || 'Spot on ♡' });
    } else {
      setAnsweredOnceWrong(true);
      setFeedback({ correct: false, message: 'Close — try another choice!' });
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
      <div className="keepsake-card rounded-3xl p-10 text-center">
        <Trophy className="mx-auto mb-3 h-8 w-8" style={{ color: 'var(--brand-primary)' }} />
        <p className="font-display mb-1 text-3xl font-medium italic">Quiz Complete!</p>
        <p className="mb-6 text-sm" style={{ color: 'var(--brand-muted)' }}>
          First-try score: <strong style={{ color: 'var(--brand-primary)' }}>{score}</strong> / {safeQuestions.length}
        </p>
        <button
          type="button"
          onClick={restartQuiz}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-6 py-2.5 editorial-label text-[10px]"
          style={{ borderColor: 'var(--brand-primary)', color: 'var(--brand-primary)' }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Retake Quiz
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="editorial-label text-[10px]" style={{ color: 'var(--brand-muted)' }}>
          Question {String(index + 1).padStart(2, '0')} / {String(safeQuestions.length).padStart(2, '0')}
        </span>
        <span className="editorial-label text-[10px]" style={{ color: 'var(--brand-primary)' }}>
          Score: {score}
        </span>
      </div>

      <div className="keepsake-card rounded-3xl p-6 sm:p-8">
        <h3 className="font-display mb-5 text-2xl font-medium italic sm:text-3xl">
          {current.question}
        </h3>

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
                className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2"
                style={{
                  backgroundColor: isCorrectChoice
                    ? 'var(--brand-soft)'
                    : isWrongChoice
                    ? 'rgba(178, 58, 82, 0.06)'
                    : 'var(--brand-bg)',
                  borderColor: isCorrectChoice
                    ? 'var(--brand-primary)'
                    : isWrongChoice
                    ? '#b23a52'
                    : 'var(--brand-border)',
                  color: isWrongChoice ? '#b23a52' : 'var(--brand-ink)',
                }}
              >
                <span>
                  <span className="editorial-label mr-2.5 text-[10px] opacity-55">
                    {String.fromCharCode(65 + optIdx)}.
                  </span>
                  {opt}
                </span>
                {isCorrectChoice && (
                  <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--brand-primary)' }} />
                )}
              </button>
            );
          })}
        </div>

        {feedback && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p
              className="font-display text-lg italic"
              style={{ color: feedback.correct ? 'var(--brand-primary)' : '#b23a52' }}
            >
              {feedback.message}
            </p>
            {feedback.correct && (
              <button
                type="button"
                onClick={nextQuestion}
                className="min-h-10 cursor-pointer rounded-full px-5 py-2 editorial-label text-[10px]"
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

const GAME_TABS = [
  { id: 'balloon', label: 'Balloon Pop' },
  { id: 'memory', label: 'Memory' },
  { id: 'quiz', label: 'Quiz' },
];

export function GamesHubSection({ photos, quizQuestions, onWinConfetti }) {
  const [activeGame, setActiveGame] = useState('balloon');

  return (
    <section
      id="play"
      aria-labelledby="games-heading"
      className="border-b"
      style={{ borderColor: 'var(--brand-border)' }}
    >
      <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-22">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <StickerBadge icon="sparkle" className="mb-3">
              07 / Playroom
            </StickerBadge>
            <h2 id="games-heading" className="font-display text-4xl font-medium sm:text-5xl">
              Mini <span className="italic font-normal">Games</span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Choose a mini game"
            className="inline-flex w-full rounded-full border p-1 sm:w-auto"
            style={{
              backgroundColor: 'var(--brand-surface)',
              borderColor: 'var(--brand-border)',
            }}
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
                  className="min-h-10 flex-1 cursor-pointer rounded-full px-4 py-2 editorial-label text-[10px] transition sm:flex-initial"
                  style={{
                    backgroundColor: active ? 'var(--brand-primary)' : 'transparent',
                    color: active ? 'var(--brand-on-primary)' : 'var(--brand-muted)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {activeGame === 'balloon' && <BalloonPopGame onWinConfetti={onWinConfetti} />}
        {activeGame === 'memory' && <MemoryMatchGame photos={photos} onWinConfetti={onWinConfetti} />}
        {activeGame === 'quiz' && <BirthdayQuizGame questions={quizQuestions} onWinConfetti={onWinConfetti} />}
      </div>
    </section>
  );
}
