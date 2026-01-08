
import React from 'react';

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`glass-card p-4 md:p-6 rounded-2xl ${className}`}>
    {children}
  </div>
);

export const Button: React.FC<{ 
  children: React.ReactNode; 
  onClick?: () => void; 
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  className?: string;
  type?: "button" | "submit" | "reset";
}> = ({ children, onClick, variant = 'primary', className = '', type = "button" }) => {
  const variants = {
    primary: 'bg-pink-600 hover:bg-pink-500 text-white electric-shadow-pink',
    secondary: 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700',
    danger: 'bg-rose-600 hover:bg-rose-500 text-white',
    outline: 'bg-transparent border border-pink-500/50 hover:bg-pink-500/10 text-pink-400',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      className={`px-6 py-4 rounded-xl font-bold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none min-h-[52px] flex items-center justify-center ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

export const Slider: React.FC<{ 
  label: string; 
  value: number; 
  min: number; 
  max: number; 
  onChange: (val: number) => void; 
  unit?: string 
}> = ({ label, value, min, max, onChange, unit = "" }) => (
  <div className="space-y-4">
    <div className="flex justify-between items-center">
      <label className="text-slate-300 font-medium text-sm">{label}</label>
      <span className="text-pink-400 font-bold text-lg">{value}{unit}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value))}
      className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-pink-500"
    />
  </div>
);

export const SelectionCard: React.FC<{
  label: string;
  options: { label: string; value: number }[];
  currentValue: number;
  onChange: (val: number) => void;
}> = ({ label, options, currentValue, onChange }) => (
  <div className="space-y-3">
    <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{label}</label>
    <div className="grid grid-cols-2 gap-3">
      {options.map((opt) => (
        <button
          key={opt.label}
          onClick={() => onChange(opt.value)}
          className={`py-4 px-4 rounded-xl border transition-all duration-200 font-bold ${
            currentValue === opt.value
              ? 'bg-pink-600/20 border-pink-500 text-pink-400'
              : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  </div>
);
