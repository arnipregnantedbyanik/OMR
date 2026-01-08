
import React, { useState } from 'react';
import { SetupView } from './components/SetupView';
import { ExamView } from './components/ExamView';
import { ResultsView } from './components/ResultsView';
import { AppState, ExamConfig, UserAnswers, ExamResult, SubjectScore, SubjectSection } from './types';

export const RU_SUBJECTS: SubjectSection[] = [
  { name: 'Bangla', start: 1, end: 8 },
  { name: 'Accounting', start: 9, end: 28 },
  { name: 'Finance', start: 29, end: 40 },
  { name: 'English', start: 41, end: 60 },
  { name: 'Management', start: 61, end: 80 },
];

export const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

const App: React.FC = () => {
  const [view, setView] = useState<AppState>('setup');
  const [config, setConfig] = useState<ExamConfig>({
    mode: 'full',
    totalQuestions: 80,
    correctValue: 1.25,
    negativeValue: 0.25,
    examId: 'B',
    durationMinutes: 60,
    answerKey: {},
    facultyName: 'ব্যবসায় শিক্ষা অনুষদ 2025-26',
    unitName: 'ইউনিট - বি',
    subjects: RU_SUBJECTS,
  });
  const [answers, setAnswers] = useState<UserAnswers>({});
  const [results, setResults] = useState<ExamResult | null>(null);

  const handleStartExam = (newConfig: ExamConfig) => {
    setConfig(newConfig);
    setAnswers({});
    setView('exam');
  };

  const handleFinishExam = (finalAnswers: UserAnswers) => {
    const correctKey = config.answerKey;
    let totalCorrect = 0;
    let totalWrong = 0;
    let totalSkipped = 0;

    const subjectsToUse = config.mode === 'full' ? (config.subjects || []) : [{ name: 'Custom Test', start: 1, end: config.totalQuestions }];

    const subjectBreakdown: SubjectScore[] = subjectsToUse.map((subj) => {
      let sCorrect = 0;
      let sWrong = 0;
      for (let i = subj.start; i <= subj.end; i++) {
        const ua = finalAnswers[i];
        const ca = correctKey[i];
        if (!ua) continue;
        if (ua === ca) sCorrect++;
        else sWrong++;
      }
      return {
        name: subj.name,
        correct: sCorrect,
        wrong: sWrong,
        score: (sCorrect * config.correctValue) - (sWrong * config.negativeValue)
      };
    });

    for (let i = 1; i <= config.totalQuestions; i++) {
      const ua = finalAnswers[i];
      const ca = correctKey[i];
      if (!ua) totalSkipped++;
      else if (ua === ca) totalCorrect++;
      else totalWrong++;
    }

    const totalScore = (totalCorrect * config.correctValue) - (totalWrong * config.negativeValue);
    const maxPossibleScore = config.totalQuestions * config.correctValue;
    const accuracy = (config.totalQuestions - totalSkipped) > 0 
      ? (totalCorrect / (config.totalQuestions - totalSkipped)) * 100 
      : 0;

    setResults({
      totalScore,
      correctCount: totalCorrect,
      wrongCount: totalWrong,
      skippedCount: totalSkipped,
      accuracy,
      maxScore: maxPossibleScore,
      subjectBreakdown,
      userAnswers: finalAnswers
    });
    setAnswers(finalAnswers);
    setView('result');
  };

  const handleRestart = () => {
    setView('setup');
    setResults(null);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-950 text-slate-100 selection:bg-pink-500 selection:text-white pb-10">
      <div className="absolute top-[-5%] left-[-5%] w-[40%] h-[40%] bg-pink-600/10 blur-[100px] rounded-full"></div>
      <div className="absolute bottom-[-5%] right-[-5%] w-[40%] h-[40%] bg-blue-600/10 blur-[100px] rounded-full"></div>
      
      <main className="relative z-10 container mx-auto px-4 py-8 md:py-12 max-w-5xl h-full">
        <div className="flex flex-col items-center mb-10 space-y-6">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-blue-600 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative p-3 bg-white rounded-full shadow-2xl border-4 border-slate-100 transform hover:rotate-3 transition-transform">
              <img 
                src="https://upload.wikimedia.org/wikipedia/en/2/2e/University_of_Rajshahi_Logo.png" 
                alt="RU Official Crest" 
                className="w-20 h-20 md:w-24 md:h-24 object-contain"
                loading="eager"
              />
            </div>
          </div>
          
          <div className="text-center space-y-2">
            <h1 className="text-2xl md:text-5xl font-black tracking-tight text-white font-poppins leading-none">
              RAJSHAHI UNIVERSITY
              <span className="block text-slate-400 mt-2 text-sm md:text-lg font-bold tracking-[0.4em] uppercase">প্রাচ্যের ক্যামব্রিজ</span>
              <span className="block text-pink-500 mt-1 md:mt-2 text-lg md:text-3xl font-extrabold uppercase tracking-wider">Admission Simulation Portal</span>
            </h1>
            <div className="flex flex-wrap justify-center gap-2 md:gap-4 pt-2">
               <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest">{config.facultyName}</span>
               <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] md:text-xs font-bold text-pink-400 uppercase tracking-widest">{config.unitName}</span>
            </div>
          </div>
        </div>

        {view === 'setup' && <SetupView initialConfig={config} onStart={handleStartExam} />}
        {view === 'exam' && <ExamView config={config} onFinish={handleFinishExam} />}
        {view === 'result' && results && <ResultsView result={results} config={config} onRestart={handleRestart} />}
      </main>

      <footer className="relative z-10 text-center py-6 border-t border-white/5 mx-auto max-w-lg mt-12">
        <p className="text-slate-600 text-[10px] font-bold uppercase tracking-[0.5em] mb-2">Developed for RU Aspirants</p>
        <div className="flex justify-center gap-4">
           <div className="w-1.5 h-1.5 rounded-full bg-pink-600"></div>
           <div className="w-1.5 h-1.5 rounded-full bg-slate-800"></div>
           <div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div>
        </div>
      </footer>
    </div>
  );
};

export default App;
