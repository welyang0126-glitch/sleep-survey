"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Moon,
  Sun,
  ChevronRight,
  ChevronLeft,
  Check,
  Clock,
  Plus,
  Minus,
  Sparkles,
  Zap,
  Coffee,
  Brain,
  Wind,
  Smile,
  AlertCircle
} from "lucide-react";

// --- Types ---
type FormData = {
  bedTime: string;
  fallAsleepTime: number; // minutes
  wakeCount: number;
  wakeUpTime: string;
  symptoms: Record<string, boolean>;
  mouthState: string[];
  mentalState: string[];
  dayUrination: number;
  nightUrination: number;
};

const INITIAL_DATA: FormData = {
  bedTime: "23:00",
  fallAsleepTime: 30,
  wakeCount: 0,
  wakeUpTime: "07:00",
  symptoms: {},
  mouthState: [],
  mentalState: [],
  dayUrination: 5,
  nightUrination: 0,
};

const SYMPTOMS_GROUPS = [
  { id: 'groupA', label: 'Group A', items: ['뇌가 깨어있는 느낌', '머릿속이 밝아짐', '꼬리에 꼬리를 무는 생각'] },
  { id: 'groupB', label: 'Group B', items: ['불쾌한 느낌', '생생한 꿈(몸이 천근만근)', '저녁 식후 더부룩함'] },
  { id: 'groupC', label: 'Group C', items: ['누우면 정신이 번쩍', '이유 없는 두근거림/불안'] },
  { id: 'groupD', label: 'Group D', items: ['작은 소리에 깜짝', '재입면 1시간 이상 소요', '건망증 심화'] },
  { id: 'groupE', label: 'Group E', items: ['새벽 열/식은땀', '새벽 허기/기운 없음', '걱정부터 떠오름'] },
];

const ALL_SYMPTOMS = SYMPTOMS_GROUPS.flatMap(g => g.items);

const MOUTH_STATES = ['건조함', '텁텁함', '쓴맛', '설태'];
const MENTAL_STATES = ['우울함', '짜증/분노', '의욕 저하'];

// --- Components ---

const Button = ({
  children,
  onClick,
  primary = false,
  className = "",
  disabled = false
}: {
  children: React.ReactNode;
  onClick?: () => void;
  primary?: boolean;
  className?: string;
  disabled?: boolean;
}) => (
  <motion.button
    whileTap={{ scale: 0.98, y: 2 }}
    whileHover={{ scale: 1.02, backgroundColor: primary ? "#FF8095" : "#FAFAFA" }}
    onClick={onClick}
    disabled={disabled}
    className={`
      px-10 py-5 rounded-[24px] font-semibold transition-all duration-500
      ${primary
        ? "bg-brand-pink text-white shadow-[0_20px_40px_-15px_rgba(255,107,129,0.3)]"
        : "bg-white text-brand-black border border-zinc-100 shadow-sm"}
      ${disabled ? "opacity-30 cursor-not-allowed" : "cursor-pointer"}
      ${className}
    `}
  >
    {children}
  </motion.button>
);

const TimePicker = ({ value, onChange, label }: { value: string, onChange: (v: string) => void, label: string }) => {
  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <span className="text-zinc-400 text-xs sm:text-sm font-medium tracking-widest uppercase">{label}</span>
      <div className="relative group w-full flex justify-center">
        <input
          type="time"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="text-5xl sm:text-6xl font-light tracking-tighter text-brand-black bg-transparent border-none focus:ring-0 cursor-pointer appearance-none text-center"
        />
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-2/3 h-0.5 bg-brand-pink scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-center" />
      </div>
    </div>
  );
};

const NumberStepper = ({ value, onChange, label, unit }: { value: number, onChange: (v: number) => void, label: string, unit: string }) => (
  <div className="flex flex-col items-center gap-4 w-full">
    <span className="text-zinc-400 text-sm font-medium tracking-widest uppercase">{label}</span>
    <div className="flex items-center gap-8">
      <motion.button
        whileTap={{ scale: 0.8 }}
        onClick={() => onChange(Math.max(0, value - 1))}
        className="w-12 h-12 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 hover:border-brand-pink hover:text-brand-pink transition-colors"
      >
        <Minus size={20} />
      </motion.button>
      <div className="flex flex-col items-center">
        <span className="text-5xl font-light text-brand-black">{value}</span>
        <span className="text-xs text-zinc-400 ml-1">{unit}</span>
      </div>
      <motion.button
        whileTap={{ scale: 0.8 }}
        onClick={() => onChange(value + 1)}
        className="w-12 h-12 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 hover:border-brand-pink hover:text-brand-pink transition-colors"
      >
        <Plus size={20} />
      </motion.button>
    </div>
  </div>
);

const CardOption = ({ label, selected, onClick }: { label: string, selected: boolean, onClick: () => void }) => (
  <motion.div
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`
      p-6 rounded-[28px] cursor-pointer border-2 transition-all duration-500 flex items-center justify-between
      ${selected
        ? "border-brand-pink bg-brand-pink/5 text-brand-pink"
        : "border-brand-black/5 bg-white text-zinc-400 hover:border-brand-pink/30"}
    `}
  >
    <span className="font-semibold text-lg">{label}</span>
    <div className={`
      w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-300
      ${selected ? "bg-brand-pink border-brand-pink shadow-[0_0_10px_rgba(255,107,129,0.3)]" : "border-zinc-100 bg-white"}
    `}>
      {selected && <Check size={16} className="text-white" strokeWidth={3} />}
    </div>
  </motion.div>
);

// --- Main Page ---

export default function SurveyPage() {
  const [step, setStep] = useState(0);
  const [subStep, setSubStep] = useState(0); // For Focus Mode questions
  const [data, setData] = useState<FormData>(INITIAL_DATA);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  if (!mounted) return null;

  const progress = (step / 4) * 100;

  return (
    <main className="h-screen w-full flex flex-col items-center bg-white overflow-hidden relative selection:bg-brand-pink/20">
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 w-full h-1.5 bg-brand-pink/5 z-50">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
          className="h-full bg-brand-pink shadow-[0_0_10px_rgba(255,107,129,0.5)]"
        />
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.section
            key="step0"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -20, filter: "blur(10px)" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 w-full max-w-md mx-auto flex flex-col items-center justify-center px-6 sm:px-10 text-center"
          >
            <motion.div
              initial={{ rotate: -10, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 1 }}
              className="relative mb-12"
            >
              <div className="absolute inset-0 bg-brand-pink blur-[60px] opacity-20" />
              <div className="w-28 h-28 rounded-[40px] bg-white border border-brand-pink/10 shadow-[0_20px_50px_rgba(255,107,129,0.1)] flex items-center justify-center relative z-10">
                <Moon size={48} className="text-brand-pink" strokeWidth={1.5} />
              </div>
            </motion.div>
            <h1 className="text-5xl font-bold text-brand-black mb-6 leading-[1.2] tracking-tight">
              당신의 깊은 밤,<br /><span className="text-brand-pink">진정한 쉼</span>을 위한 시작
            </h1>
            <p className="text-zinc-400 text-xl mb-14 max-w-sm leading-relaxed font-light">
              의료진의 철학이 담긴 정밀 문진으로<br />당신의 수면 생태계를 분석합니다.
            </p>
            <Button primary onClick={nextStep} className="w-full max-w-xs text-xl py-6 rounded-[32px]">
              문진 시작하기
            </Button>
          </motion.section>
        )}

        {step === 1 && (
          <motion.section
            key="step1"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 w-full max-w-md mx-auto flex flex-col items-center py-12 sm:py-20 px-6 sm:px-8"
          >
            <header className="mb-16 text-center">
              <span className="text-brand-pink font-bold tracking-[0.2em] text-sm mb-4 block opacity-50 uppercase">01 / Rhythm</span>
              <h2 className="text-4xl font-bold text-brand-black tracking-tight">Circadian Cycle</h2>
              <p className="text-zinc-400 mt-3 text-lg font-light">통상적인 수면 시간을 설정해주세요</p>
            </header>

            <div className="flex-1 w-full max-w-md flex flex-col justify-center gap-20">
              <div className="grid grid-cols-2 gap-12">
                <TimePicker
                  label="평균 취침"
                  value={data.bedTime}
                  onChange={(v) => setData({ ...data, bedTime: v })}
                />
                <TimePicker
                  label="평균 기상"
                  value={data.wakeUpTime}
                  onChange={(v) => setData({ ...data, wakeUpTime: v })}
                />
              </div>

              <div className="flex flex-col gap-16">
                <div className="space-y-8">
                  <div className="flex justify-between items-baseline">
                    <span className="text-brand-black font-semibold text-lg tracking-tight">입면 소요 시간</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-brand-pink">{data.fallAsleepTime}</span>
                      <span className="text-zinc-400 font-medium">분</span>
                    </div>
                  </div>
                  <div className="relative h-2 w-full bg-brand-pink/5 rounded-full">
                    <input
                      type="range" min="0" max="120" step="5"
                      value={data.fallAsleepTime}
                      onChange={(e) => setData({ ...data, fallAsleepTime: parseInt(e.target.value) })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <motion.div
                      className="absolute h-full bg-brand-pink rounded-full"
                      style={{ width: `${(data.fallAsleepTime / 120) * 100}%` }}
                    />
                    <motion.div
                      className="absolute h-6 w-6 bg-white border-4 border-brand-pink rounded-full -top-2 shadow-lg"
                      style={{ left: `calc(${(data.fallAsleepTime / 120) * 100}% - 12px)` }}
                    />
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="flex justify-between items-baseline">
                    <span className="text-brand-black font-semibold text-lg tracking-tight">중간에 깨는 횟수</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-brand-pink">{data.wakeCount}</span>
                      <span className="text-zinc-400 font-medium">회</span>
                    </div>
                  </div>
                  <div className="relative h-2 w-full bg-brand-pink/5 rounded-full">
                    <input
                      type="range" min="0" max="10" step="1"
                      value={data.wakeCount}
                      onChange={(e) => setData({ ...data, wakeCount: parseInt(e.target.value) })}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <motion.div
                      className="absolute h-full bg-brand-pink rounded-full"
                      style={{ width: `${(data.wakeCount / 10) * 100}%` }}
                    />
                    <motion.div
                      className="absolute h-6 w-6 bg-white border-4 border-brand-pink rounded-full -top-2 shadow-lg"
                      style={{ left: `calc(${(data.wakeCount / 10) * 100}% - 12px)` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <footer className="mt-auto w-full max-w-sm flex gap-4 pt-10">
              <Button onClick={prevStep} className="flex-1 text-zinc-400">Back</Button>
              <Button primary onClick={nextStep} className="flex-[2]">Next Chapter</Button>
            </footer>
          </motion.section>
        )}

        {step === 2 && (
          <motion.section
            key="step2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex-1 w-full max-w-md mx-auto flex flex-col items-center py-12 sm:py-20 px-6 sm:px-8"
          >
            <header className="mb-14 text-center">
              <span className="text-brand-pink font-bold tracking-[0.2em] text-sm mb-4 block opacity-50 uppercase">02 / Deep Symptoms</span>
              <h2 className="text-4xl font-bold text-brand-black tracking-tight">Focused Analysis</h2>
              <p className="text-zinc-400 mt-3 text-lg font-light">지금 이 증상이 느껴지시나요? ({subStep + 1}/{ALL_SYMPTOMS.length})</p>
            </header>

            <div className="flex-1 w-full max-w-sm flex flex-col items-center justify-center">
              <div className="w-full relative py-12">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={subStep}
                    initial={{ opacity: 0, y: 50, filter: "blur(20px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -50, filter: "blur(20px)" }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full h-80 rounded-[60px] bg-white border-2 border-brand-black/5 p-12 flex flex-col items-center justify-center text-center shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)]"
                  >
                    <motion.div
                      animate={{
                        scale: [1, 1.05, 1],
                        opacity: [0.8, 1, 0.8]
                      }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="w-20 h-20 rounded-full bg-brand-pink/5 flex items-center justify-center mb-10"
                    >
                      <Zap size={36} className="text-brand-pink" strokeWidth={1.5} />
                    </motion.div>

                    <h3 className="text-3xl font-bold text-brand-black leading-tight tracking-[calc(-0.02em)]">
                      {ALL_SYMPTOMS[subStep]}
                    </h3>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="grid grid-cols-2 gap-6 w-full mt-8">
                <Button
                  onClick={() => {
                    const newData = { ...data };
                    newData.symptoms[ALL_SYMPTOMS[subStep]] = false;
                    setData(newData);
                    if (subStep < ALL_SYMPTOMS.length - 1) setSubStep(subStep + 1);
                    else nextStep();
                  }}
                  className="!rounded-[40px] py-10 text-2xl"
                >
                  아니오
                </Button>
                <Button
                  primary
                  onClick={() => {
                    const newData = { ...data };
                    newData.symptoms[ALL_SYMPTOMS[subStep]] = true;
                    setData(newData);
                    setTimeout(() => {
                      if (subStep < ALL_SYMPTOMS.length - 1) setSubStep(subStep + 1);
                      else nextStep();
                    }, 300);
                  }}
                  className="!rounded-[40px] py-10 text-2xl"
                >
                  예
                </Button>
              </div>
            </div>

            <footer className="mt-auto w-full max-w-sm flex justify-between items-center pt-10">
              <button
                onClick={() => subStep > 0 ? setSubStep(subStep - 1) : prevStep()}
                className="w-14 h-14 rounded-full border border-brand-black/5 flex items-center justify-center text-zinc-300 hover:text-brand-black hover:border-brand-black transition-all"
              >
                <ChevronLeft size={24} />
              </button>

              <div className="flex gap-2">
                {SYMPTOMS_GROUPS.map((g, i) => {
                  const itemsBefore = SYMPTOMS_GROUPS.slice(0, i).reduce((acc, cur) => acc + cur.items.length, 0);
                  const isCurrentGroup = subStep >= itemsBefore && subStep < itemsBefore + g.items.length;
                  const isPastGroup = subStep >= itemsBefore + g.items.length;

                  return (
                    <motion.div
                      key={g.id}
                      animate={{
                        width: isCurrentGroup ? 32 : 8,
                        backgroundColor: isCurrentGroup || isPastGroup ? "#FF6B81" : "#E5E5E5"
                      }}
                      className="h-2 rounded-full transition-all duration-300"
                    />
                  );
                })}
              </div>

              <button
                onClick={() => subStep < ALL_SYMPTOMS.length - 1 ? setSubStep(subStep + 1) : nextStep()}
                className="w-14 h-14 rounded-full border border-brand-black/5 flex items-center justify-center text-zinc-300 hover:text-brand-black hover:border-brand-black transition-all"
              >
                <ChevronRight size={24} />
              </button>
            </footer>
          </motion.section>
        )}

        {step === 3 && (
          <motion.section
            key="step3"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 w-full max-w-md mx-auto flex flex-col items-center py-12 sm:py-20 px-6 sm:px-8 overflow-y-auto no-scrollbar"
          >
            <header className="mb-14 text-center flex-shrink-0">
              <span className="text-brand-pink font-bold tracking-[0.2em] text-sm mb-4 block opacity-50 uppercase">03 / State</span>
              <h2 className="text-4xl font-bold text-brand-black tracking-tight">Body & Mind</h2>
              <p className="text-zinc-400 mt-3 text-lg font-light">전체적인 신체 감각을 체크합니다</p>
            </header>

            <div className="w-full max-w-sm space-y-20 pb-20">
              <section className="space-y-8">
                <div className="flex items-center gap-3">
                  <div className="w-1 h-6 bg-brand-pink rounded-full" />
                  <label className="text-brand-black text-xl font-bold tracking-tight">입안의 느낌</label>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {MOUTH_STATES.map(s => (
                    <CardOption
                      key={s} label={s}
                      selected={data.mouthState.includes(s)}
                      onClick={() => {
                        const next = data.mouthState.includes(s)
                          ? data.mouthState.filter(i => i !== s)
                          : [...data.mouthState, s];
                        setData({ ...data, mouthState: next });
                      }}
                    />
                  ))}
                </div>
              </section>

              <section className="space-y-8">
                <div className="flex items-center gap-3">
                  <div className="w-1 h-6 bg-brand-pink rounded-full" />
                  <label className="text-brand-black text-xl font-bold tracking-tight">현재 심리 상태</label>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {MENTAL_STATES.map(s => (
                    <CardOption
                      key={s} label={s}
                      selected={data.mentalState.includes(s)}
                      onClick={() => {
                        const next = data.mentalState.includes(s)
                          ? data.mentalState.filter(i => i !== s)
                          : [...data.mentalState, s];
                        setData({ ...data, mentalState: next });
                      }}
                    />
                  ))}
                </div>
              </section>

              <section className="bg-white border-2 border-brand-black/5 rounded-[50px] p-12 space-y-16 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.03)]">
                <NumberStepper
                  label="낮 동안 소변 횟수"
                  unit="회"
                  value={data.dayUrination}
                  onChange={(v) => setData({ ...data, dayUrination: v })}
                />
                <div className="h-px bg-brand-black/5 w-full" />
                <NumberStepper
                  label="밤 동안 소변 횟수"
                  unit="회"
                  value={data.nightUrination}
                  onChange={(v) => setData({ ...data, nightUrination: v })}
                />
              </section>
            </div>

            <footer className="mt-auto w-full max-w-sm flex gap-4 pt-10 sticky bottom-0 bg-white/90 backdrop-blur-xl border-t border-brand-black/5">
              <Button onClick={prevStep} className="flex-1 text-zinc-400">Back</Button>
              <Button primary onClick={nextStep} className="flex-[2]">Complete Survey</Button>
            </footer>
          </motion.section>
        )}

        {step === 4 && (
          <motion.section
            key="step4"
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 w-full max-w-md mx-auto flex flex-col items-center justify-center px-6 sm:px-10 text-center"
          >
            <div className="relative mb-16">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute inset-0 bg-brand-pink blur-[100px] opacity-30"
              />
              <motion.div
                animate={{
                  y: [0, -15, 0],
                  rotate: [0, 10, -10, 0]
                }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="w-40 h-40 rounded-[50px] bg-brand-pink shadow-[0_40px_100px_rgba(255,107,129,0.4)] flex items-center justify-center relative z-10"
              >
                <Sparkles size={72} className="text-white" strokeWidth={1} />
              </motion.div>
            </div>

            <h1 className="text-5xl font-bold text-brand-black mb-8 leading-tight tracking-tight">
              당신의 데이터가<br /><span className="text-brand-pink">치유의 양분</span>이 됩니다
            </h1>
            <p className="text-zinc-400 text-xl mb-20 max-w-sm leading-relaxed font-light">
              문진 결과가 원장님께 안전하게 전달되었습니다.<br />잠시만 기다려주세요.
            </p>
            <Button primary onClick={() => window.location.reload()} className="w-full max-w-xs text-xl py-6 rounded-[32px]">
              처음으로
            </Button>
          </motion.section>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        input[type="time"]::-webkit-calendar-picker-indicator {
          display: none;
          -webkit-appearance: none;
        }
        input[type="time"] {
          -webkit-appearance: none;
          min-width: 160px;
        }
      `}</style>
    </main>
  );
}
