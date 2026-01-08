
import React, { useState } from 'react';
import { ExamConfig, UserAnswers } from '../types';
import { Card, Button, Slider } from './ui-elements';
import { RU_SUBJECTS, OPTION_LABELS } from '../App';

interface SetupViewProps {
  initialConfig: ExamConfig;
  onStart: (config: ExamConfig) => void;
}

type SetupStep = 'modeSelection' | 'settings' | 'answerKey';

export const SetupView: React.FC<SetupViewProps> = ({ initialConfig, onStart }) => {
  const [config, setConfig] = useState<ExamConfig>(initialConfig);
  const [step, setStep] = useState<SetupStep>('modeSelection');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(RU_SUBJECTS.map(s => s.name));

  const handleToggleKey = (qNum: number, option: string) => {
    setConfig(prev => {
      const newKey = { ...prev.answerKey };
      if (newKey[qNum] === option) {
        delete newKey[qNum];
      } else {
        newKey[qNum] = option;
      }
      return { ...prev, answerKey: newKey };
    });
  };

  const toggleSubjectSelection = (subjectName: string) => {
    setSelectedSubjects(prev => 
      prev.includes(subjectName) 
        ? prev.filter(s => s !== subjectName) 
        : [...prev, subjectName]
    );
  };

  const fillRandomly = () => {
    const randomKey: UserAnswers = {};
    for (let i = 1; i <= config.totalQuestions; i++) {
      randomKey[i] = OPTION_LABELS[Math.floor(Math.random() * OPTION_LABELS.length)];
    }
    setConfig({ ...config, answerKey: randomKey });
  };

  const isKeyComplete = Object.keys(config.answerKey).length === config.totalQuestions;

  const selectMode = (mode: 'full' | 'subject-wise') => {
    if (mode === 'full') {
      setConfig({
        ...config,
        mode: 'full',
        totalQuestions: 80,
        durationMinutes: 60,
        subjects: RU_SUBJECTS,
        selectedSubjectNames: RU_SUBJECTS.map(s => s.name)
      });
      setSelectedSubjects(RU_SUBJECTS.map(s => s.name));
    } else {
      setConfig({
        ...config,
        mode: 'subject-wise',
        totalQuestions: 25,
        durationMinutes: 20,
        subjects: undefined,
        selectedSubjectNames: []
      });
      setSelectedSubjects([]);
    }
    setStep('settings');
  };

  const handleSettingsFinish = () => {
    if (config.mode === 'subject-wise' && selectedSubjects.length === 0) {
      alert("অন্তত একটি বিষয় নির্বাচন করুন!");
      return;
    }
    
    const finalConfig = { ...config, selectedSubjectNames: selectedSubjects };
    
    // In subject-wise mode, we re-calculate ranges if needed, 
    // but here we simplify: all questions fall under selected subjects.
    setConfig(finalConfig);
    setStep('answerKey');
  };

  return (
    <div className="flex flex-col items-center space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-1000 pb-20">
      <div className="text-center space-y-3">
        <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tighter font-poppins">
          {step === 'modeSelection' && 'পরীক্ষার ধরন নির্বাচন করুন'}
          {step === 'settings' && (config.mode === 'full' ? 'পূর্ণাঙ্গ মডেল টেস্ট কনফিগারেশন' : 'বিষয়ভিত্তিক মডেল টেস্ট কনফিগারেশন')}
          {step === 'answerKey' && 'সঠিক উত্তরপত্র (Master Key)'}
        </h2>
        <div className="flex justify-center gap-1">
          <div className={`h-1.5 rounded-full transition-all duration-500 ${step === 'modeSelection' ? 'w-12 bg-pink-500' : 'w-4 bg-slate-800'}`}></div>
          <div className={`h-1.5 rounded-full transition-all duration-500 ${step === 'settings' ? 'w-12 bg-pink-500' : 'w-4 bg-slate-800'}`}></div>
          <div className={`h-1.5 rounded-full transition-all duration-500 ${step === 'answerKey' ? 'w-12 bg-pink-500' : 'w-4 bg-slate-800'}`}></div>
        </div>
      </div>

      <div className="w-full max-w-2xl">
        {step === 'modeSelection' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in zoom-in-95 duration-500">
            <button 
              onClick={() => selectMode('full')}
              className="group relative flex flex-col items-center p-8 bg-slate-900 border-2 border-slate-800 rounded-3xl hover:border-pink-500 transition-all text-center space-y-4 overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <img src="https://upload.wikimedia.org/wikipedia/en/2/2e/University_of_Rajshahi_Logo.png" className="w-24 h-24" alt="RU Logo" />
              </div>
              <div className="w-16 h-16 bg-pink-500/10 rounded-2xl flex items-center justify-center text-pink-500 group-hover:bg-pink-500 group-hover:text-white transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-black text-white uppercase tracking-tight">পূর্ণাঙ্গ মডেল টেস্ট</h3>
                <p className="text-slate-500 text-xs mt-2">৮০টি প্রশ্ন, ৬০ মিনিট (ফিক্সড)</p>
              </div>
            </button>

            <button 
              onClick={() => selectMode('subject-wise')}
              className="group relative flex flex-col items-center p-8 bg-slate-900 border-2 border-slate-800 rounded-3xl hover:border-blue-500 transition-all text-center space-y-4"
            >
              <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-black text-white uppercase tracking-tight">বিষয়ভিত্তিক মডেল টেস্ট</h3>
                <p className="text-slate-500 text-xs mt-2">বিষয় নির্বাচন এবং প্রশ্নের সংখ্যা আপনার ইচ্ছা মতো</p>
              </div>
            </button>
          </div>
        )}

        {step === 'settings' && (
          <div className="space-y-8 animate-in slide-in-from-left-4 duration-700">
            <Card className="relative overflow-hidden group">
              <div className="space-y-8 relative z-10">
                <div className="space-y-2">
                  <label className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Exam ID / Set Code</label>
                  <input
                    type="text"
                    value={config.examId}
                    onChange={(e) => setConfig({...config, examId: e.target.value.toUpperCase()})}
                    className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-pink-500 transition-all text-white font-bold text-xl tracking-widest uppercase"
                    placeholder="E.G. RU-SET-A"
                  />
                </div>

                {config.mode === 'full' ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-950/60 p-5 rounded-2xl border border-white/5 flex flex-col items-center text-center">
                      <span className="text-3xl font-black text-white">80</span>
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">Questions (Fixed)</span>
                    </div>
                    <div className="bg-slate-950/60 p-5 rounded-2xl border border-white/5 flex flex-col items-center text-center">
                      <span className="text-3xl font-black text-white">60</span>
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">Minutes (Fixed)</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8 p-2">
                    <div className="space-y-3">
                      <label className="text-slate-400 text-[10px] font-black uppercase tracking-widest block">বিষয় নির্বাচন করুন</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {RU_SUBJECTS.map(s => (
                          <button
                            key={s.name}
                            onClick={() => toggleSubjectSelection(s.name)}
                            className={`p-3 rounded-xl border text-[10px] font-black transition-all ${
                              selectedSubjects.includes(s.name)
                                ? 'bg-pink-600/20 border-pink-500 text-pink-400'
                                : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'
                            }`}
                          >
                            {s.name}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <Slider 
                      label="প্রশ্নের সংখ্যা"
                      min={5}
                      max={100}
                      value={config.totalQuestions}
                      onChange={(val) => setConfig({...config, totalQuestions: val})}
                      unit=" টি"
                    />
                    <Slider 
                      label="পরীক্ষার সময়"
                      min={5}
                      max={120}
                      value={config.durationMinutes}
                      onChange={(val) => setConfig({...config, durationMinutes: val})}
                      unit=" মিনিট"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-emerald-500/5 p-5 rounded-2xl border border-emerald-500/20 text-center">
                    <span className="block text-emerald-400 font-black text-2xl">+1.25</span>
                    <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">সঠিক উত্তর</span>
                  </div>
                  <div className="bg-rose-500/5 p-5 rounded-2xl border border-rose-500/20 text-center">
                    <span className="block text-rose-500 font-black text-2xl">-0.25</span>
                    <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">ভুল উত্তর</span>
                  </div>
                </div>
              </div>
            </Card>
            
            <div className="flex gap-4">
              <Button variant="secondary" onClick={() => setStep('modeSelection')} className="flex-1 py-5 uppercase tracking-widest font-black">
                ফিরে যান
              </Button>
              <Button onClick={handleSettingsFinish} className="flex-[2] py-5 text-xl font-black uppercase tracking-widest shadow-2xl">
                উত্তরপত্র সেট করুন
              </Button>
            </div>
          </div>
        )}

        {step === 'answerKey' && (
          <div className="space-y-8 animate-in slide-in-from-right-4 duration-700">
            <div className="flex flex-wrap justify-between items-center gap-4 bg-slate-900/80 border border-slate-800 p-5 rounded-2xl backdrop-blur-md">
              <div className="space-y-0.5">
                <div className="text-xl font-black text-pink-500 tracking-tight">
                  অগ্রগতি: {Object.keys(config.answerKey).length} / {config.totalQuestions}
                </div>
                <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">সঠিক উত্তরগুলো নির্বাচন করুন</div>
              </div>
              <button 
                onClick={fillRandomly} 
                className="text-[10px] text-white bg-white/5 hover:bg-pink-600 border border-white/10 px-5 py-2.5 rounded-full transition-all font-black uppercase tracking-widest shadow-lg"
              >
                অটো ফিল (Random)
              </button>
            </div>

            <Card className="max-h-[500px] overflow-y-auto p-2 md:p-6 custom-scrollbar bg-slate-950/40">
              <div className="space-y-12">
                {config.mode === 'full' && config.subjects ? (
                  config.subjects.map(subj => (
                    <div key={subj.name} className="space-y-4">
                      <div className="sticky top-0 z-10 py-2 bg-slate-900/95 backdrop-blur-sm -mx-2 px-2 flex items-center gap-3">
                        <span className="text-pink-500 font-black text-xs uppercase tracking-[0.3em] font-poppins">{subj.name}</span>
                        <div className="flex-1 h-px bg-pink-500/20"></div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {Array.from({ length: subj.end - subj.start + 1 }, (_, idx) => subj.start + idx).map((qNum) => (
                          <div key={qNum} className="flex items-center justify-between p-4 bg-slate-900/60 rounded-2xl border border-white/5 hover:border-pink-500/40 transition-all shadow-sm group">
                            <span className="text-slate-600 group-hover:text-white transition-colors font-black text-xs w-8">{qNum}.</span>
                            <div className="flex gap-1.5">
                              {OPTION_LABELS.map((opt) => (
                                <button
                                  key={opt}
                                  onClick={() => handleToggleKey(qNum, opt)}
                                  className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs border-2 transition-all ${
                                    config.answerKey[qNum] === opt
                                      ? 'bg-pink-600 border-white text-white shadow-xl scale-110'
                                      : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-500 hover:text-white'
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Array.from({ length: config.totalQuestions }, (_, i) => i + 1).map((qNum) => (
                      <div key={qNum} className="flex items-center justify-between p-4 bg-slate-900/60 rounded-2xl border border-white/5 hover:border-pink-500/40 transition-all shadow-sm group">
                        <span className="text-slate-600 group-hover:text-white transition-colors font-black text-xs w-8">{qNum}.</span>
                        <div className="flex gap-1.5">
                          {OPTION_LABELS.map((opt) => (
                            <button
                              key={opt}
                              onClick={() => handleToggleKey(qNum, opt)}
                              className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs border-2 transition-all ${
                                config.answerKey[qNum] === opt
                                  ? 'bg-pink-600 border-white text-white shadow-xl scale-110'
                                  : 'bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-500 hover:text-white'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            <div className="flex flex-col md:flex-row gap-4">
              <Button variant="secondary" onClick={() => setStep('settings')} className="flex-1 py-5 text-lg uppercase tracking-widest font-black">
                সেটিংস এ ফিরে যান
              </Button>
              <Button 
                onClick={() => onStart(config)} 
                className="flex-[2] py-5 text-xl font-black uppercase tracking-widest shadow-2xl"
                variant={isKeyComplete ? 'primary' : 'outline'}
              >
                পরীক্ষা শুরু করুন
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
