import React, { useState } from 'react';
import { Award, GraduationCap, RefreshCw, Send, X } from 'lucide-react';
import type { LabState, QuizQuestion } from '../types/chemistry.ts';
import { generateLocalMentorReply, pickNextLocalQuiz } from '../utils/quizEngine.ts';

interface ChatMessage {
  id: string;
  sender: 'prof' | 'user';
  text: string;
}

interface ProfessorManuhePanelProps {
  open: boolean;
  onClose: () => void;
  labState: LabState;
  messages: ChatMessage[];
  onAppendMessage: (sender: 'prof' | 'user', text: string) => void;
}

export const ProfessorManuhePanel: React.FC<ProfessorManuhePanelProps> = ({
  open,
  onClose,
  labState,
  messages,
  onAppendMessage,
}) => {
  const [tab, setTab] = useState<'chat' | 'quiz'>('chat');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Always a New Quiz state
  const [quiz, setQuiz] = useState<QuizQuestion>(() => pickNextLocalQuiz([]));
  const [seenIds, setSeenIds] = useState<string[]>(() => [quiz.id]);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [quizLoading, setQuizLoading] = useState(false);

  if (!open) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || loading) return;

    onAppendMessage('user', q);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/professor/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          labContext: {
            contents: labState.contents,
            phase: labState.phase,
            temperature: labState.temperature,
            volumeMl: labState.volumeMl,
            massG: labState.massG,
            pH: labState.pH,
            lastProductFormula: labState.lastProductFormula,
          },
        }),
      });
      if (!res.ok) throw new Error('Fallback to local mentor');
      const data = await res.json();
      onAppendMessage('prof', data.answer || generateLocalMentorReply(q, labState));
    } catch {
      onAppendMessage('prof', generateLocalMentorReply(q, labState));
    } finally {
      setLoading(false);
    }
  };

  const handleNewQuiz = async () => {
    setQuizLoading(true);
    setSelectedChoice(null);
    try {
      const res = await fetch('/api/professor/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seenIds }),
      });
      if (!res.ok) throw new Error('Fallback quiz');
      const nextQ = (await res.json()) as QuizQuestion;
      setQuiz(nextQ);
      setSeenIds((prev) => [...prev, nextQ.id]);
    } catch {
      const nextLocal = pickNextLocalQuiz(seenIds);
      setQuiz(nextLocal);
      setSeenIds((prev) => [...prev, nextLocal.id]);
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSelectOption = (idx: number) => {
    if (selectedChoice !== null) return;
    setSelectedChoice(idx);
    setScore((s) => ({
      correct: s.correct + (idx === quiz.correctIndex ? 1 : 0),
      total: s.total + 1,
    }));
  };

  return (
    <aside className="pointer-events-auto fixed top-[58px] right-4 bottom-24 z-30 flex w-full max-w-[360px] flex-col overflow-hidden rounded-xl border border-slate-700/80 bg-[#0b101b] shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/15 text-cyan-300">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-100">Professor Manuhe</div>
            <div className="text-[11px] text-cyan-400">Chemistry Mentor & Safety Lead</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-slate-800 p-1 text-slate-400 hover:border-cyan-400 hover:text-cyan-300"
          aria-label="Close Professor Manuhe Panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Mode Switch */}
      <div className="grid grid-cols-2 gap-1 border-b border-slate-800 bg-slate-900/60 p-1.5">
        <button
          type="button"
          onClick={() => setTab('chat')}
          className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
            tab === 'chat' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Lab Mentor Chat
        </button>
        <button
          type="button"
          onClick={() => setTab('quiz')}
          className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
            tab === 'quiz' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Always a New Quiz
        </button>
      </div>

      {tab === 'chat' ? (
        <>
          <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[90%] rounded-lg px-3 py-2 leading-relaxed ${
                  m.sender === 'user'
                    ? 'ml-auto bg-cyan-600 text-white'
                    : 'border border-slate-800 bg-slate-900 text-slate-200'
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="max-w-[75%] rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-400">
                Professor Manuhe is analyzing stoichiometry...
              </div>
            )}
          </div>

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-slate-800 bg-slate-900/70 p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about bonds, wash-downs, precision..."
              className="flex-1 rounded-md border border-slate-700 bg-[#07090e] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-md bg-cyan-600 p-2 text-white hover:bg-cyan-500 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </>
      ) : (
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-mono text-[11px] text-cyan-300">{quiz.topic}</span>
            <span className="flex items-center gap-1 font-mono text-[11px] text-slate-300">
              <Award className="h-3.5 w-3.5 text-amber-400" />
              Score: {score.correct}/{score.total}
            </span>
          </div>

          <p className="text-sm font-medium leading-snug text-slate-100">{quiz.question}</p>

          <div className="space-y-2">
            {quiz.options.map((opt, idx) => {
              const isSelected = selectedChoice === idx;
              const isCorrect = idx === quiz.correctIndex;
              let btnStyle = 'border-slate-800 bg-slate-900/70 text-slate-200 hover:border-cyan-500/60';
              if (selectedChoice !== null) {
                if (isCorrect) btnStyle = 'border-emerald-500/60 bg-emerald-950/40 text-emerald-200';
                else if (isSelected) btnStyle = 'border-rose-500/60 bg-rose-950/40 text-rose-200';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${btnStyle}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {selectedChoice !== null && (
            <div className="rounded-lg border border-slate-700 bg-slate-900 p-3 text-xs leading-relaxed text-slate-300">
              <strong className="text-cyan-300">Explanation: </strong>
              {quiz.explanation}
            </div>
          )}

          <button
            type="button"
            onClick={handleNewQuiz}
            disabled={quizLoading}
            className="mt-auto flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-600 py-2 text-xs font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${quizLoading ? 'animate-spin' : ''}`} />
            <span>Next New Question</span>
          </button>
        </div>
      )}
    </aside>
  );
};
