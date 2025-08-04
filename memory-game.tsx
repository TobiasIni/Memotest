"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { toast } from "sonner"

type MemoryCard = {
  id: number;
  imageSrc: string;
  isMatched: boolean;
};

const createImagePairs = () => {
  const imageSources = [
    "Logo_D3.png",
    "Logo_D3.png",
    "limonMemoTest.png",
    "limonMemoTest.png",
    "limonMemoTest.png",
    "limonMemoTest.png",
  ];

  const cards: MemoryCard[] = [];

  imageSources.forEach((src, index) => {
    cards.push(
      { id: index, imageSrc: src, isMatched: false },
      { id: index, imageSrc: src, isMatched: false }
    );
  });

  return cards.sort(() => Math.random() - 0.5);
};

export default function MemoryGame() {
  const [cards, setCards] = useState<MemoryCard[]>(createImagePairs());
  const [flippedIndexes, setFlippedIndexes] = useState<number[]>([])
  const [matches, setMatches] = useState(0)
  const [isChecking, setIsChecking] = useState(false)
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const timerInterval = useRef<NodeJS.Timeout | null>(null);
  const matchSound = useRef<HTMLAudioElement | null>(null);
  const errorSound = useRef<HTMLAudioElement | null>(null);
  const [showWinModal, setShowWinModal] = useState(false);

  const startTimer = () => {
    setTimeLeft(60);
    setGameStarted(true);
    timerInterval.current = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime === null) return 60;
        if (prevTime > 0) {
          return prevTime - 1;
        } else {
          clearInterval(timerInterval.current!);
          toast.error("⏰ ¡Tiempo agotado! El juego ha terminado.", {
            className: "bg-red-900 text-red-100 border-red-700"
          });
          resetGame();
          return 0;
        }
      });
    }, 1000);
  };

  const stopTimer = () => {
    if (timerInterval.current) {
      clearInterval(timerInterval.current);
      timerInterval.current = null;
    }
  };

  useEffect(() => {
    if (matches === cards.length / 2 && gameStarted) {
      stopTimer();
      setShowWinModal(true); // Mostrar el modal de victoria
    }
  }, [matches, cards.length, gameStarted]);

  useEffect(() => {
    return () => {
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
      }
    };
  }, []);

  const handleCardClick = (clickedIndex: number) => {
    if (!gameStarted && flippedIndexes.length === 0) {
      startTimer();
    }

    if (isChecking || cards[clickedIndex].isMatched) return
    if (flippedIndexes.includes(clickedIndex)) return
    if (flippedIndexes.length === 2) return

    const newFlipped = [...flippedIndexes, clickedIndex]
    setFlippedIndexes(newFlipped)

    if (newFlipped.length === 2) {
      setIsChecking(true)
      const [firstIndex, secondIndex] = newFlipped
      const firstCard = cards[firstIndex]
      const secondCard = cards[secondIndex]

      if (firstCard.id === secondCard.id) {
        if (matchSound.current) {
          matchSound.current.currentTime = 0;
          matchSound.current.play();
        }
        setTimeout(() => {
          setCards(cards.map((card, index) =>
            index === firstIndex || index === secondIndex
              ? { ...card, isMatched: true }
              : card
          ))
          setFlippedIndexes([])
          setMatches(m => m + 1)
          setIsChecking(false)
        }, 500)
      } else {
        if (errorSound.current) {
          errorSound.current.currentTime = 0;
          errorSound.current.play();
        }
        setTimeout(() => {
          setFlippedIndexes([])
          setIsChecking(false)
        }, 1000)
      }
    }
  }

  const resetGame = () => {
    stopTimer();
    setCards(createImagePairs())
    setFlippedIndexes([])
    setMatches(0)
    setIsChecking(false)
    setTimeLeft(null);
    setGameStarted(false);
    setShowWinModal(false); // Ocultar el modal al reiniciar
  }

  const formatTime = (seconds: number | null): string => {
    if (seconds === null) return "1:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 space-y-8 bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-950">
      <audio ref={matchSound} src="/sounds/matchCasinoSound.mp3" preload="auto" />
      <audio ref={errorSound} src="/sounds/errorMatch.mp3" preload="auto" />

      {/* Cartel Emergente de Victoria */}
      <AnimatePresence>
        {showWinModal && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3 }}
            className="fixed top-0 left-0 w-full h-full flex items-center justify-center bg-black/50 backdrop-blur-md z-50"
          >
            <motion.div
              className="bg-gradient-to-br from-yellow-400 to-orange-500 text-white rounded-xl shadow-lg p-8 text-center space-y-4"
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.4, type: "spring", stiffness: 100 }}
            >
              <h2 className="text-3xl font-bold tracking-tight text-orange-900 drop-shadow-md">
                ¡Victoria Real! 🏆
              </h2>
              <p className="text-lg text-orange-200">
                ¡Encontraste todas las parejas en{' '}
                <span className="font-semibold text-yellow-300">
                  {formatTime(60 - timeLeft!)}
                </span>
                ! ¡Tu memoria es asombrosa! ✨
              </p>
              <Button
                onClick={resetGame}
                variant="outline"
                size="lg"
                className="bg-orange-800 border-orange-600 hover:bg-orange-700 hover:border-orange-500 text-yellow-100 hover:text-yellow-50"
              >
                Jugar Otra Vez
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 text-transparent bg-clip-text">
          Memo D3
        </h1>
        <p className="text-indigo-200">
          Coincidencias Encontradas: {matches} de {cards.length / 2}
        </p>
        {timeLeft !== null && (
          <p className="text-yellow-300 font-semibold text-lg">
            Tiempo restante: {formatTime(timeLeft)}
          </p>
        )}
        {!gameStarted && timeLeft === null && (
          <p className="text-gray-400">
            Haz clic en la primera carta para iniciar el cronómetro.
          </p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4 md:gap-6 p-6 rounded-xl bg-indigo-950/50 backdrop-blur-sm">
        {cards.map((card, index) => (
          <motion.div
            key={card.imageSrc + index}
            initial={{ rotateY: 0 }}
            animate={{
              rotateY: card.isMatched || flippedIndexes.includes(index) ? 180 : 0,
            }}
            transition={{ duration: 0.3 }}
            className="perspective-1000"
          >
            <Card
              className={`relative w-24 h-24 md:w-32 md:h-32 cursor-pointer transform-style-3d transition-all duration-300 ${
                card.isMatched
                  ? "bg-indigo-900/50 border-indigo-400/50"
                  : flippedIndexes.includes(index)
                  ? "bg-indigo-800/50 border-indigo-500/50"
                  : "bg-indigo-950 border-indigo-800 hover:border-indigo-600 hover:bg-indigo-900/80"
              }`}
              onClick={() => handleCardClick(index)}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-transparent via-indigo-500/5 to-white/5" />
              <AnimatePresence>
                {(card.isMatched || flippedIndexes.includes(index)) && (
                  <motion.div
                    initial={{ opacity: 0, rotateY: 180 }}
                    animate={{ opacity: 1, rotateY: 180 }}
                    exit={{ opacity: 0, rotateY: 180 }}
                    className="absolute inset-0 flex items-center justify-center backface-hidden"
                  >
                    <img
                      src={card.imageSrc}
                      alt="Memory Card"
                      className="w-16 h-16 md:w-20 md:h-20 object-contain"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        ))}
      </div>

      <Button
        onClick={resetGame}
        variant="outline"
        size="lg"
        className="bg-indigo-950 border-indigo-700 hover:bg-indigo-900 hover:border-indigo-500 text-indigo-200 hover:text-indigo-100"
      >
        Start New Game
      </Button>
    </div>
  );
}