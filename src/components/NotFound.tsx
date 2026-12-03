import React from 'react';
import { Scissors, Home } from 'lucide-react';
import { defaultBarbershopData } from '../data/barbershop-data';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { FloatingWhatsApp } from './FloatingWhatsApp';
import { themes, type ThemePalette } from '../types/theme';

interface NotFoundProps {
  currentTheme: ThemePalette;
  onThemeChange: (theme: ThemePalette) => void;
  onNavigateHome: () => void;
}

export const NotFound: React.FC<NotFoundProps> = ({
  currentTheme,
  onThemeChange,
  onNavigateHome
}) => {
  const themeConfig = themes[currentTheme];
  const data = defaultBarbershopData;

  return (
    <div 
      className="min-h-screen text-[#EDEDED] font-sans antialiased flex flex-col justify-between transition-colors duration-300"
      style={{ backgroundColor: themeConfig.bgMain }}
    >
      {/* Header Consistent with Brand */}
      <Navbar
        onOpenBooking={onNavigateHome}
        currentTheme={currentTheme}
        onThemeChange={onThemeChange}
      />

      {/* Main 404 Content Area */}
      <main className="relative flex-1 flex items-center justify-center py-16 px-6 overflow-hidden">
        
        {/* Background Watermark Text "404 ERROR" */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none opacity-[0.03] font-cinzel text-8xl sm:text-[16rem] md:text-[22rem] font-black text-white whitespace-nowrap">
          404 ERROR
        </div>

        {/* Ambient Radial Glow */}
        <div 
          className="absolute w-96 h-96 rounded-full blur-[140px] pointer-events-none opacity-20 -top-10"
          style={{ backgroundColor: themeConfig.accent }}
        />

        <div className="relative z-10 max-w-xl mx-auto text-center flex flex-col items-center">
          
          {/* Custom Stylized Barbershop Storefront / Pole Vector Illustration */}
          <div className="relative mb-6 group">
            {/* Storefront / Barber pole card frame */}
            <div className="w-56 h-44 sm:w-64 sm:h-52 rounded-sm bg-[#15181E] border border-zinc-700/80 p-3 shadow-2xl relative flex flex-col justify-between card-glow">
              
              {/* Storefront Awning Header */}
              <div 
                className="w-full py-2 px-3 rounded-xs border flex items-center justify-between"
                style={{ 
                  backgroundColor: '#0F1115',
                  borderColor: 'rgba(255,255,255,0.1)'
                }}
              >
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-red-500/80" />
                  <div className="w-2 h-2 rounded-full bg-amber-500/80" />
                  <div className="w-2 h-2 rounded-full bg-emerald-500/80" />
                </div>
                <span className="font-cinzel text-[10px] font-black tracking-widest uppercase text-white truncate max-w-[120px]">
                  {data.name}
                </span>
                <Scissors className="w-3.5 h-3.5" style={{ color: themeConfig.accent }} />
              </div>

              {/* Store Window & Barber Pole Animation */}
              <div className="relative flex-1 my-2 bg-[#0B0C0E] border border-zinc-800 rounded-xs flex items-center justify-around px-4 overflow-hidden">
                
                {/* Traditional Barber Pole with animated diagonal stripes */}
                <div className="w-4 h-24 rounded-full border border-zinc-700 overflow-hidden relative shadow-inner shrink-0">
                  <div 
                    className="w-full h-full opacity-80"
                    style={{
                      background: `repeating-linear-gradient(45deg, #EF4444, #EF4444 6px, #FFFFFF 6px, #FFFFFF 12px, #3B82F6 12px, #3B82F6 18px)`
                    }}
                  />
                </div>

                {/* Glass Door with Scissors Cut Notice */}
                <div className="flex flex-col items-center text-center px-2">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center border mb-1.5 shadow-md"
                    style={{ borderColor: themeConfig.accent, backgroundColor: '#161920' }}
                  >
                    <Scissors className="w-5 h-5 -rotate-45" style={{ color: themeConfig.accent }} />
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                    Página Não Encontrada
                  </span>
                </div>

                {/* Right Barber Pole */}
                <div className="w-4 h-24 rounded-full border border-zinc-700 overflow-hidden relative shadow-inner shrink-0">
                  <div 
                    className="w-full h-full opacity-80"
                    style={{
                      background: `repeating-linear-gradient(-45deg, #EF4444, #EF4444 6px, #FFFFFF 6px, #FFFFFF 12px, #3B82F6 12px, #3B82F6 18px)`
                    }}
                  />
                </div>

              </div>

              {/* Base Doorstep */}
              <div className="h-1.5 w-full bg-zinc-700 rounded-full" />
            </div>

            {/* Subtle floating badge */}
            <div className="absolute -bottom-3 -right-2 bg-[#1C2028] border border-zinc-700 px-2.5 py-0.5 rounded-full text-[10px] font-mono text-zinc-300 shadow-lg">
              HTTP 404
            </div>
          </div>

          {/* Big Bold 404 Headline */}
          <h1 className="font-cinzel text-5xl sm:text-6xl md:text-7xl font-black tracking-widest text-white leading-none my-2 drop-shadow-xl">
            404
          </h1>

          {/* Witty Barbershop Copy (Inspired by Reference) */}
          <p className="font-cinzel text-base sm:text-lg font-bold text-white uppercase tracking-wider mt-2 mb-3">
            Parece que alguém passou a navalha onde não devia...
          </p>

          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed max-w-md mb-8">
            A página que você tentou acessar foi aparada por engano ou mudou de endereço. Mas não se preocupe: a cadeira está pronta para você voltar à página principal e agendar seu corte!
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onNavigateHome}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-sm text-xs font-bold uppercase tracking-wider text-black transition-all shadow-lg active:scale-95 cursor-pointer hover:brightness-110"
              style={{ backgroundColor: themeConfig.accent }}
            >
              <Home className="w-4 h-4 text-black" />
              <span>Voltar para o Início</span>
            </button>

            <a
              href={`https://wa.me/${data.whatsappNumber}?text=${encodeURIComponent(
                'Olá! Estava no site da ' + data.name + ' e gostaria de agendar um horário.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-sm text-xs font-semibold uppercase tracking-wider text-white bg-[#161920] hover:bg-[#1C2028] border border-zinc-700 transition-all cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4 fill-[#25D366]" />
              <span>Falar no WhatsApp</span>
            </a>
          </div>

        </div>

      </main>

      {/* Footer Consistent with Brand */}
      <Footer />

      {/* Floating WhatsApp Action */}
      <FloatingWhatsApp />
    </div>
  );
};
