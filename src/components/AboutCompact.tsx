import React from 'react';
import { CheckCircle2, Award } from 'lucide-react';
import { defaultBarbershopData } from '../data/barbershop-data';

interface AboutCompactProps {
  accentColor?: string;
}

export const AboutCompact: React.FC<AboutCompactProps> = ({ accentColor = '#C8A97E' }) => {
  const data = defaultBarbershopData;

  return (
    <section id="sobre" className="py-20 bg-[#0E1013] relative border-t border-zinc-800">
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left: Compact Visual Frame */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-sm overflow-hidden border border-zinc-800 shadow-xl group">
              <img
                src={data.about.image}
                alt="Ambiente da Barbearia"
                className="w-full h-[320px] sm:h-[360px] object-cover grayscale contrast-125 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              
              {/* Universal Quality Badge */}
              <div className="absolute bottom-4 left-4 right-4 bg-[#14161C]/95 border border-zinc-700/80 p-3 rounded-xs flex items-center gap-3 backdrop-blur-sm">
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 border"
                  style={{ borderColor: accentColor }}
                >
                  <Award className="w-4 h-4" style={{ color: accentColor }} />
                </div>
                <div>
                  <span className="font-cinzel text-xs font-bold text-white block">Excelência em Cada Detalhe</span>
                  <span className="text-[10px] text-zinc-400 block">Cortes Modernos & Barba Tradicional</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Universal Storytelling */}
          <div className="lg:col-span-7">
            <span 
              className="text-xs font-semibold uppercase tracking-[0.2em] block mb-2"
              style={{ color: accentColor }}
            >
              Sobre a {data.name}
            </span>

            <h2 className="font-cinzel text-2xl sm:text-3xl md:text-4xl font-black text-white uppercase tracking-wider mb-4 leading-tight">
              {data.about.headline}
            </h2>

            <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed mb-4">
              {data.about.paragraph1}
            </p>

            <p className="text-zinc-400 text-xs leading-relaxed mb-6">
              {data.about.paragraph2}
            </p>

            {/* 4 Universal Value Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-zinc-800 text-xs text-zinc-300">
              {data.about.bullets.map((bullet, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: accentColor }} />
                  <span>{bullet}</span>
                </div>
              ))}
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
