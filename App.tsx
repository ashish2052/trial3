
import React, { useState, useEffect, useCallback } from 'react';
import { QuizState } from './types';
import { QUESTIONS, POSITIVE_FEEDBACKS, NEGATIVE_FEEDBACKS } from './constants';
import { Heart, Sparkles, AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<QuizState>(QuizState.START);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; isCorrect: boolean } | null>(null);
  const [noButtonCount, setNoButtonCount] = useState(0);
  const [showNoAlert, setShowNoAlert] = useState<string | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [isLocked, setIsLocked] = useState(false);

  // Initialize cursor position logic
  useEffect(() => {
    setCursorPos({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

    const handleMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement) {
        setCursorPos(prev => {
          let newX = prev.x + e.movementX;
          let newY = prev.y + e.movementY;

          // Clamp to screen
          newX = Math.max(0, Math.min(newX, window.innerWidth));
          newY = Math.max(0, Math.min(newY, window.innerHeight));

          return { x: newX, y: newY };
        });
      }
    };

    const handleGlobalClick = (e: MouseEvent) => {
      if (document.pointerLockElement) {
        // Manual hit testing because the real cursor is locked
        const target = document.elementFromPoint(cursorPos.x, cursorPos.y) as HTMLElement;
        if (target && target !== e.target && (target.tagName === 'BUTTON' || target.closest('button'))) {
          const btn = target.tagName === 'BUTTON' ? target : target.closest('button');
          btn?.click();
        }
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mousedown', handleGlobalClick);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mousedown', handleGlobalClick);
    };
  }, [cursorPos]); // Dependency on cursorPos might be heavy, but needed for click target

  // Prevent leaving the page & Disable Context Menu
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (gameState !== QuizState.SUCCESS) {
        e.preventDefault();
        e.returnValue = 'You cannot leave yet! We are not done!';
      }
    };

    // Disable Right Click
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    // Trap Back Button
    const handlePopState = (e: PopStateEvent) => {
      window.history.pushState(null, "", window.location.href);
    };

    const handleLockChange = () => {
      setIsLocked(!!document.pointerLockElement);
    };

    window.history.pushState(null, "", window.location.href);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('pointerlockchange', handleLockChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('pointerlockchange', handleLockChange);
    };
  }, [gameState]);

  const handleStart = () => {
    setGameState(QuizState.QUIZ);
    // Trigger Fullscreen
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen().catch(err => console.log(err));
    }
    // Trigger Pointer Lock
    if (elem.requestPointerLock) {
      elem.requestPointerLock();
    }
  };

  const handleAnswer = (selectedOption: string) => {
    const currentQuestion = QUESTIONS[currentQuestionIndex];
    const isCorrect = selectedOption === currentQuestion.correctAnswer;

    if (isCorrect) {
      setScore(prev => prev + 1);
      setFeedback({
        text: POSITIVE_FEEDBACKS[Math.floor(Math.random() * POSITIVE_FEEDBACKS.length)],
        isCorrect: true
      });
    } else {
      setFeedback({
        text: NEGATIVE_FEEDBACKS[Math.min(currentQuestionIndex, NEGATIVE_FEEDBACKS.length - 1)],
        isCorrect: false
      });
    }

    setTimeout(() => {
      setFeedback(null);
      if (currentQuestionIndex < QUESTIONS.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        setGameState(QuizState.PROPOSAL);
      }
    }, 2500);
  };

  const handleValentineResponse = (response: boolean) => {
    if (response) {
      setGameState(QuizState.SUCCESS);
      setShowNoAlert(null);
      if (document.exitFullscreen) document.exitFullscreen();
      if (document.exitPointerLock) document.exitPointerLock();
    } else {
      const newCount = noButtonCount + 1;
      setNoButtonCount(newCount);
      if (newCount === 1) {
        setShowNoAlert("Alert: Wrong button! Try again princess. ❤️");
      } else if (newCount >= 2) {
        setShowNoAlert(`${newCount} in a row... u really dont want to be my valentines? 🥺`);
      }
    }
  };

  const renderStart = () => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center p-6 animate-fadeIn">
      <div className="bg-white p-10 rounded-3xl shadow-2xl border-4 border-pink-200 relative">
        <Heart className="text-pink-500 w-16 h-16 mx-auto mb-6 animate-bounce" fill="currentColor" />
        <h1 className="text-4xl md:text-5xl font-romantic text-pink-600 mb-6">Hey Beautiful!</h1>
        <p className="text-gray-600 text-lg mb-8 max-w-md">
          I've prepared a little something to see how well you know us.
          Are you ready to prove your love?
        </p>
        <button
          onClick={handleStart}
          className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-4 px-10 rounded-full text-xl transition-all hover:scale-105 active:scale-95 shadow-lg flex items-center justify-center gap-2 mx-auto"
        >
          Yes, Let's Begin! <ChevronRight />
        </button>
      </div>
    </div>
  );

  const renderQuiz = () => {
    const question = QUESTIONS[currentQuestionIndex];
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] p-6">
        <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-8 border-t-8 border-pink-400 relative overflow-hidden">
          <div className="flex justify-between items-center mb-8">
            <span className="bg-pink-100 text-pink-600 px-4 py-1 rounded-full font-bold">
              Question {currentQuestionIndex + 1} of {QUESTIONS.length}
            </span>
            <span className="text-pink-400 flex items-center gap-1">
              <Heart fill="currentColor" size={16} /> {score} / {QUESTIONS.length}
            </span>
          </div>

          <h2 className="text-2xl md:text-3xl font-semibold text-gray-800 mb-8">
            {question.text}
          </h2>

          <div className="grid gap-4">
            {question.options.map((option, idx) => (
              <button
                key={idx}
                disabled={!!feedback}
                onClick={() => handleAnswer(option)}
                className={`w-full p-4 text-left rounded-xl border-2 transition-all text-lg
                  ${feedback ? 'cursor-not-allowed' : 'hover:border-pink-500 hover:bg-pink-50 cursor-pointer'}
                  border-gray-100 bg-gray-50 text-gray-700 active:scale-[0.98]`}
              >
                {option}
              </button>
            ))}
          </div>

          {feedback && (
            <div className={`absolute inset-0 flex flex-col items-center justify-center p-8 bg-white/95 backdrop-blur-sm z-10 transition-all animate-scaleIn`}>
              {feedback.isCorrect ? (
                <CheckCircle2 className="text-green-500 w-20 h-20 mb-4 animate-bounce" />
              ) : (
                <AlertCircle className="text-red-400 w-20 h-20 mb-4 animate-shake" />
              )}
              <p className={`text-2xl font-romantic text-center ${feedback.isCorrect ? 'text-green-600' : 'text-red-500'}`}>
                {feedback.text}
              </p>
              {feedback.isCorrect && <Sparkles className="text-yellow-400 absolute top-10 right-10 animate-pulse" />}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderProposal = () => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-6">
      <div className="bg-white p-10 rounded-3xl shadow-2xl border-4 border-pink-300 text-center max-w-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-pink-300 via-red-400 to-pink-300"></div>

        <img
          src="https://picsum.photos/seed/love/400/300"
          alt="Us"
          className="w-full h-48 object-cover rounded-xl mb-6 shadow-md"
        />

        <h2 className="text-3xl md:text-4xl font-romantic text-pink-600 mb-4">Final Question...</h2>
        <p className="text-gray-700 text-xl mb-10 font-medium">
          Will you be my Valentine? 🌹
        </p>

        {showNoAlert && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 animate-shake border border-red-200">
            {showNoAlert}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={() => handleValentineResponse(true)}
            className="bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-12 rounded-full text-xl shadow-lg transition-transform hover:scale-110 active:scale-95"
          >
            Yes! 💖
          </button>
          <button
            onClick={() => handleValentineResponse(false)}
            className="bg-gray-200 hover:bg-gray-300 text-gray-600 font-bold py-3 px-8 rounded-full text-lg shadow transition-all hover:scale-90"
            style={{
              transform: noButtonCount > 0 ? `scale(${Math.max(0.5, 1 - noButtonCount * 0.1)})` : 'none'
            }}
          >
            No
          </button>
        </div>
      </div>
    </div>
  );

  const renderSuccess = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 animate-fadeIn overflow-hidden bg-gradient-to-br from-pink-400 to-red-500 text-white">
      <div className="relative text-center">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-float opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              fontSize: `${Math.random() * 20 + 20}px`
            }}
          >
            ❤️
          </div>
        ))}

        <div className="bg-white/20 backdrop-blur-md p-12 rounded-[3rem] border border-white/30 shadow-2xl relative z-10">
          <Heart className="w-24 h-24 mx-auto mb-6 animate-pulse text-white" fill="white" />
          <h1 className="text-5xl md:text-7xl font-romantic mb-6">Yes I knew it!</h1>
          <p className="text-2xl md:text-3xl font-light max-w-lg mx-auto leading-relaxed">
            I love you more than words can express. <br />
            You're stuck with me forever now! 🥰
          </p>
          <div className="mt-12 text-sm uppercase tracking-widest opacity-80">
            Happy Valentine's Day My Love
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen selection:bg-pink-200 selection:text-pink-800 ${isLocked ? 'cursor-none' : ''}`}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        @keyframes scaleIn {
          from { transform: scale(0.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes float {
          0% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-100px) rotate(180deg); }
          100% { transform: translateY(-200px) rotate(360deg); opacity: 0; }
        }
        .animate-fadeIn { animation: fadeIn 0.8s ease-out forwards; }
        .animate-shake { animation: shake 0.3s ease-in-out infinite; }
        .animate-scaleIn { animation: scaleIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
        .animate-float { animation: float 10s linear infinite; }
        .cursor-none { cursor: none !important; }
      `}</style>

      {/* Custom Cursor */}
      {isLocked && (
        <div
          style={{
            position: 'fixed',
            left: cursorPos.x,
            top: cursorPos.y,
            pointerEvents: 'none',
            zIndex: 9999,
            transform: 'translate(-50%, -50%)'
          }}
        >
          <Heart fill="#ec4899" className="text-pink-600 filter drop-shadow-lg" size={32} />
        </div>
      )}

      {gameState === QuizState.START && renderStart()}
      {gameState === QuizState.QUIZ && renderQuiz()}
      {gameState === QuizState.PROPOSAL && renderProposal()}
      {gameState === QuizState.SUCCESS && renderSuccess()}

      <footer className="fixed bottom-4 left-0 w-full text-center text-pink-300 text-xs pointer-events-none">
        Forever & Always ❤️
      </footer>
    </div>
  );
};

export default App;
