import React, { useState, useEffect } from 'react';
import { BrandLogo } from '../common/BrandLogo.js';
import { GraduationCap, ShieldCheck } from 'lucide-react';

interface SlideItem {
  title: string;
  subtitle: string;
  imageUrl: string;
  fallbackGradient: string;
}

const SLIDES: SlideItem[] = [
  {
    title: 'Modern Campus Infrastructure',
    subtitle: 'Centralized oversight across buildings, classrooms, and study facilities',
    imageUrl: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1600&q=80',
    fallbackGradient: 'linear-gradient(135deg, #07365B 0%, #0B4F7A 100%)',
  },
  {
    title: 'Focused Classroom Learning',
    subtitle: 'Empowering students with organized attendance, seating, and academic tracking',
    imageUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1600&q=80',
    fallbackGradient: 'linear-gradient(135deg, #052946 0%, #0B4F7A 100%)',
  },
  {
    title: 'Dedicated Faculty & Mentorship',
    subtitle: 'Streamlined schedules and workflows so educators focus on teaching',
    imageUrl: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1600&q=80',
    fallbackGradient: 'linear-gradient(135deg, #07365B 0%, #083D68 100%)',
  },
  {
    title: 'Smart Library & Study Halls',
    subtitle: 'Real-time shift allocation, seat mapping, and quiet study management',
    imageUrl: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1600&q=80',
    fallbackGradient: 'linear-gradient(135deg, #041C32 0%, #0B4F7A 100%)',
  },
  {
    title: 'Digital & Computer Labs',
    subtitle: 'Modern digital infrastructure built for next-generation education',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=80',
    fallbackGradient: 'linear-gradient(135deg, #07365B 0%, #0E5D8F 100%)',
  },
  {
    title: 'Holistic Campus Excellence',
    subtitle: 'Unified administration from admissions and fees to automated reminders',
    imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1600&q=80',
    fallbackGradient: 'linear-gradient(135deg, #052946 0%, #07365B 100%)',
  },
];

interface AuthShowcasePanelProps {
  logoUrl?: string | null;
}

export const AuthShowcasePanel: React.FC<AuthShowcasePanelProps> = ({ logoUrl }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full lg:w-[60%] min-h-[240px] sm:min-h-[280px] lg:min-h-screen overflow-hidden bg-[#07365B] flex flex-col justify-between shrink-0">
      {/* Background Slideshow */}
      {SLIDES.map((slide, idx) => {
        const isActive = idx === activeIndex;
        const imgFailed = failedImages[idx];
        return (
          <div
            key={slide.title}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
              isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
            }`}
            style={{ background: slide.fallbackGradient }}
          >
            {!imgFailed && (
              <img
                src={slide.imageUrl}
                alt={slide.title}
                onError={() => setFailedImages((prev) => ({ ...prev, [idx]: true }))}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        );
      })}

      {/* Deep Navy Gradient Overlay for Brand Consistency & Contrast */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#07365B]/90 via-[#07365B]/75 to-[#0B4F7A]/80" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#041C32]/90 via-transparent to-[#041C32]/40" />

      {/* Top Brand Header over Slideshow */}
      <div className="relative z-10 p-5 sm:p-8 lg:p-10 flex items-center justify-between gap-4">
        <div className="bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-lg border border-white/40 inline-flex">
          <BrandLogo
            logoUrl={logoUrl}
            title="MASTER DESK"
            subtitle="SCHOOL MANAGEMENT SYSTEM"
            theme="light"
            size="md"
          />
        </div>

        <div className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-[#F58220]/20 border border-[#FF9B38]/40 text-white text-xs font-bold backdrop-blur-sm">
          <ShieldCheck className="w-3.5 h-3.5 text-[#FF9B38]" />
          <span>Secure Admin Portal</span>
        </div>
      </div>

      {/* Main Marketing Copy */}
      <div className="relative z-10 px-5 pb-6 sm:px-8 sm:pb-8 lg:px-12 lg:pb-12 max-w-2xl space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#F58220] text-white text-[11px] font-bold uppercase tracking-wider shadow-md">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Official Administration Suite</span>
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight tracking-tight drop-shadow-sm">
          Smart School Management <span className="text-[#FF9B38]">Starts Here</span>
        </h2>

        <p className="text-sm sm:text-base text-slate-100/90 font-medium leading-relaxed max-w-xl">
          Simplifying School Administration, Empowering Education — manage admissions, seat allocation, fee billing, analytics, and automated parent-student communications from one unified portal.
        </p>

        {/* Active Slide Caption & Controls */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/15">
          <div>
            <p className="text-xs font-bold text-[#FF9B38] uppercase tracking-wider">
              {SLIDES[activeIndex].title}
            </p>
            <p className="hidden sm:block text-xs text-slate-200/85 mt-0.5">
              {SLIDES[activeIndex].subtitle}
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {SLIDES.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                aria-label={`View slide ${idx + 1}: ${s.title}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeIndex ? 'w-7 bg-[#F58220]' : 'w-2 bg-white/40 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
