
import React, { useState, useEffect } from 'react';
import { ExamConfig, UserAnswers } from '../types';
import { Card, Button } from './ui-elements';
import { OPTION_LABELS } from '../App';

interface ExamViewProps {
  config: ExamConfig;
  onFinish: (answers: UserAnswers) => void;
}

export const ExamView: React.FC<ExamViewProps> = ({ config, onFinish }) => {
  const [timeLeft, setTimeLeft] = useState(config.durationMinutes * 60);
  const [answers, setAnswers] = useState<UserAnswers>({});
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (timeLeft <= 0) {
      onFinish(answers);
      return;
    }
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, answers, onFinish]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleOption = (qNum: number, option: string) => {
    setAnswers((prev) => {
      const next = { ...prev };
      if (next[qNum] === option) {
        delete next[qNum];
      } else {
        next[qNum] = option;
      }
      return next;
    });
  };

  const filledCount = Object.keys(answers).length;
  const progress = (filledCount / config.totalQuestions) * 100;
  
  const maxScore = config.totalQuestions * config.correctValue;
  const targetMarks = maxScore * 0.8;

  const subjectSections = config.mode === 'full' && config.subjects 
    ? config.subjects 
    : [{ name: 'Custom Test', start: 1, end: config.totalQuestions }];

  return (
    <div className="relative space-y-6 md:space-y-10 animate-in fade-in zoom-in-95 duration-500 max-w-4xl mx-auto px-1">
      
      {/* Mobile-Optimized Header */}
      <div className="bg-white text-slate-900 rounded-2xl p-5 md:p-10 shadow-2xl border-b-[8px] md:border-b-[12px] border-pink-500 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-bl-full -mr-8 -mt-8 opacity-50"></div>
        
        <div className="flex flex-col gap-6 mb-8 border-b border-slate-200 pb-8 relative z-10">
          <div className="space-y-3">
            <h4 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tighter uppercase leading-none">Admission OMR</h4>
            <div className="flex flex-col gap-1">
              <span className="text-pink-600 font-black text-xs md:text-sm uppercase tracking-widest">{config.facultyName}</span>
              <span className="text-slate-500 font-bold text-[10px] md:text-xs uppercase tracking-[0.2em]">{config.unitName}</span>
            </div>
            
            <div className="mt-4 flex flex-wrap gap-2 md:gap-4 items-center">
               <div className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                  <span className="block text-[7px] font-black text-slate-400 uppercase tracking-widest">Total Q</span>
                  <span className="text-lg font-black text-slate-800">{config.totalQuestions}</span>
               </div>
               <div className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                  <span className="block text-[7px] font-black text-slate-400 uppercase tracking-widest">Set Code</span>
                  <span className="text-lg font-black text-pink-600">{config.examId}</span>
               </div>
               <div className="bg-gradient-to-br from-pink-600 to-rose-600 px-4 py-2 rounded-lg shadow-lg border border-pink-400/30 animate-pulse">
                  <span className="block text-[8px] font-black text-white/70 uppercase tracking-widest">Target</span>
                  <span className="text-lg font-black text-white">{targetMarks.toFixed(0)}</span>
               </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="text-left">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">বাকি সময়</span>
              <span className={`text-3xl md:text-4xl font-mono font-black tracking-tighter ${timeLeft < 300 ? 'text-rose-600 animate-pulse' : 'text-slate-900'}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
            <Button variant="danger" onClick={() => setShowConfirm(true)} className="px-6 py-3 text-sm font-black uppercase tracking-widest h-12">
              Submit
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
          <span>Completion</span>
          <span className="text-pink-500">{filledCount} / {config.totalQuestions}</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
          <div className="h-full bg-pink-500 rounded-full transition-all duration-700 ease-out" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      {/* OMR Grid optimized for small screens */}
      <div className="space-y-8 pb-32">
        {subjectSections.map((subject) => (
          <div key={subject.name} className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center gap-4 mb-4">
              <h3 className="text-lg md:text-2xl font-black text-pink-500 uppercase tracking-[0.2em] font-poppins">{subject.name}</h3>
              <div className="h-px flex-1 bg-pink-500/20"></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
              {Array.from({ length: subject.end - subject.start + 1 }, (_, idx) => subject.start + idx).map((qNum) => (
                <div key={qNum} className="glass-card p-3 md:p-4 rounded-xl flex items-center justify-between bg-slate-900/40 relative">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center bg-white text-slate-900 font-black rounded-lg shadow-md text-xs md:text-sm">
                      {qNum}
                    </div>
                    <div className="flex gap-1.5 md:gap-2.5">
                      {OPTION_LABELS.map((opt) => (
                        <button
                          key={opt}
                          onClick={() => toggleOption(qNum, opt)}
                          className={`w-9 h-9 md:w-11 md:h-11 rounded-full flex items-center justify-center font-black text-xs md:text-sm border-2 transition-all duration-200 ${
                            answers[qNum] === opt
                              ? 'ballpen-fill scale-110 shadow-lg'
                              : 'bg-white border-slate-100 text-slate-400 active:scale-90'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Modal - Better Mobile Sizing */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-xl" onClick={() => setShowConfirm(false)}></div>
          <Card className="relative w-full max-w-sm border-pink-500/30 bg-slate-900 overflow-hidden">
            <div className="text-center py-4">
               <h3 className="text-2xl font-black mb-2 text-white uppercase">Submit OMR?</h3>
               <p className="text-slate-400 mb-6 text-sm px-4">
                 You filled <span className="text-white font-black">{filledCount}</span> bubbles.
               </p>
               <div className="flex flex-col gap-3 px-4">
                 <Button onClick={() => onFinish(answers)} className="w-full">Final Submit</Button>
                 <button onClick={() => setShowConfirm(false)} className="text-slate-500 font-bold uppercase text-[10px] py-2">Go Back</button>
               </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
