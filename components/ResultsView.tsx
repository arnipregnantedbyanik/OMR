
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { ExamConfig, ExamResult, SubjectScore } from '../types';
import { Card, Button } from './ui-elements';

interface ResultsViewProps {
  result: ExamResult;
  config: ExamConfig;
  onRestart: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({ result, config, onRestart }) => {
  const [showReview, setShowReview] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string>('');
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);
  
  const targetMarks = result.maxScore * 0.8;
  const targetAchieved = result.totalScore >= targetMarks;

  useEffect(() => {
    const fetchAiSuggestion = async () => {
      setIsLoadingAi(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        const performanceSummary = result.subjectBreakdown
          .map(s => `${s.name}: ${s.score.toFixed(2)}/${(s.correct + s.wrong) * config.correctValue}`)
          .join(', ');

        const isSubjectWise = config.mode === 'subject-wise';
        const subjectContext = isSubjectWise 
          ? `শিক্ষার্থী শুধুমাত্র নির্দিষ্ট বিষয়ের (${config.selectedSubjectNames?.join(', ')}) উপর পরীক্ষা দিয়েছে।`
          : `শিক্ষার্থী রাজশাহী বিশ্ববিদ্যালয়ের (Unit B) একটি পূর্ণাঙ্গ মডেল টেস্ট দিয়েছে।`;

        const prompt = `ভর্তি পরীক্ষার ফলাফল বিশ্লেষণ:
        ${subjectContext}
        প্রাপ্ত নম্বর: ${result.totalScore.toFixed(2)} / ${result.maxScore} (টার্গেট ৮০% ছিল ${targetMarks.toFixed(2)})
        ব্রেকডাউন: ${performanceSummary}
        ${targetAchieved ? 'অভিনন্দন! শিক্ষার্থী টার্গেট পূরণ করেছে।' : 'শিক্ষার্থী টার্গেট পূরণ করতে পারেনি।'}
        
        পয়েন্ট আকারে ৩-৪টি লাইনে বাংলায় বিশ্লেষণ ও ক্ষতিপূরণ কৌশল দিন যা মোবাইল স্ক্রিনে সহজে পড়া যায়।`;

        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: prompt,
        });

        setAiSuggestion(response.text || 'সাজেশন জেনারেট করা সম্ভব হয়নি।');
      } catch (error) {
        setAiSuggestion('এআই বিশ্লেষণ লোড করা যাচ্ছে না। আপনার নম্বরগুলো দেখুন।');
      } finally {
        setIsLoadingAi(false);
      }
    };

    fetchAiSuggestion();
  }, [result, config, targetAchieved, targetMarks]);

  return (
    <div className="space-y-6 md:space-y-10 animate-in fade-in slide-in-from-top-4 duration-700 pb-20 px-1">
      <div className="text-center space-y-4">
        {targetAchieved && (
          <div className="mb-4 inline-block animate-bounce">
            <div className="bg-emerald-500 text-white px-6 py-2 rounded-full font-black text-xs uppercase tracking-widest shadow-lg">
              🎉 টার্গেট অর্জিত (৮০%+)
            </div>
          </div>
        )}
        <h2 className="text-2xl md:text-4xl font-black text-white">Result Dashboard</h2>
        <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{config.unitName}</span>
      </div>

      <div className="flex flex-col gap-6">
        {/* Score Card */}
        <Card className="flex flex-col items-center py-8 bg-pink-500/5 relative overflow-hidden">
          <div className="relative w-32 h-32 md:w-40 md:h-40 flex items-center justify-center">
            <div className="absolute inset-0 border-4 border-slate-900 rounded-full"></div>
            <div 
              className={`absolute inset-0 border-4 ${targetAchieved ? 'border-emerald-500' : 'border-pink-500'} rounded-full`} 
              style={{ 
                clipPath: `polygon(50% 50%, 50% 0%, ${Math.max(0, result.totalScore / result.maxScore) * 100}% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%)`,
                transform: `rotate(${(Math.max(0, result.totalScore / result.maxScore) * 360)}deg)`
              }}
            ></div>
            <div className="text-center z-10">
              <span className={`block text-3xl md:text-4xl font-black ${targetAchieved ? 'text-emerald-400' : 'text-white'}`}>{result.totalScore.toFixed(1)}</span>
              <span className="text-[8px] text-slate-500 font-black uppercase mt-1">মোট নম্বর</span>
            </div>
          </div>
          <div className="w-full mt-8 grid grid-cols-2 gap-3">
             <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-center">
                <span className="block text-pink-400 text-lg font-black">{result.accuracy.toFixed(0)}%</span>
                <span className="text-[8px] text-slate-500 font-black uppercase">সঠিকতা</span>
             </div>
             <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-center">
                <span className="block text-emerald-400 text-lg font-black">{result.correctCount}</span>
                <span className="text-[8px] text-slate-500 font-black uppercase">সঠিক উত্তর</span>
             </div>
          </div>
        </Card>

        {/* AI Analysis */}
        <Card className="border-pink-500/30 bg-slate-900/50">
          <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-3">
             <div className="p-1.5 bg-pink-500/10 rounded-lg">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
               </svg>
             </div>
             <h3 className="text-sm font-black text-white uppercase tracking-tight">AI উইকনেস অ্যানালাইসিস</h3>
          </div>
          {isLoadingAi ? (
            <div className="py-8 flex justify-center"><div className="w-6 h-6 border-2 border-pink-500 border-t-transparent rounded-full animate-spin"></div></div>
          ) : (
            <div className="text-slate-300 text-xs md:text-sm leading-relaxed whitespace-pre-wrap font-medium">
              {aiSuggestion}
            </div>
          )}
        </Card>

        {/* Breakdown */}
        <Card>
           <h4 className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">বিষয়ভিত্তিক ফলাফল</h4>
           <div className="space-y-3">
             {result.subjectBreakdown.map(subj => (
               <div key={subj.name} className="bg-slate-950/40 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                  <div className="space-y-1">
                    <span className="text-white font-black text-xs uppercase">{subj.name}</span>
                    <div className="flex gap-2 text-[8px] font-bold text-slate-500 uppercase">
                       <span className="text-emerald-500">Correct: {subj.correct}</span>
                       <span className="text-rose-500">Wrong: {subj.wrong}</span>
                    </div>
                  </div>
                  <span className="font-black text-pink-500">{subj.score.toFixed(1)}</span>
               </div>
             ))}
           </div>
        </Card>
      </div>

      <div className="flex flex-col gap-3 pt-6">
        <Button onClick={() => setShowReview(!showReview)} variant="outline">রিভিউ উত্তরপত্র</Button>
        <Button onClick={onRestart} variant="secondary">হোম স্ক্রিন</Button>
        <Button onClick={onRestart}>নতুন পরীক্ষা</Button>
      </div>

      {showReview && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-8 animate-in slide-in-from-bottom-4">
          {Array.from({ length: config.totalQuestions }, (_, i) => i + 1).map(qNum => {
            const ua = result.userAnswers[qNum];
            const ca = config.answerKey[qNum];
            const isCorrect = ua === ca;
            const isSkipped = !ua;
            return (
              <div key={qNum} className={`p-2 rounded-lg border text-[10px] ${isSkipped ? 'bg-slate-900' : isCorrect ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'}`}>
                <div className="flex justify-between font-black mb-1">
                  <span className="text-slate-500">#{qNum}</span>
                  <span className={isCorrect ? 'text-emerald-500' : 'text-rose-500'}>{isCorrect ? '✓' : '✗'}</span>
                </div>
                <div className="flex gap-2 font-bold uppercase">
                  <span className="text-slate-400">Y: {ua || '-'}</span>
                  <span className="text-emerald-500">C: {ca}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
