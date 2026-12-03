import React from 'react';
import { Scissors, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import { defaultBarbershopData } from '../data/barbershop-data';

interface FeaturesProps {
  accentColor?: string;
}

export const Features: React.FC<FeaturesProps> = ({ accentColor = '#C8A97E' }) => {
  const data = defaultBarbershopData;

  return (
    <section id="diferenciais" className="py-20 bg-[#0B0C0E] relative border-t border-zinc-800">
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        
        {/* Section Heading */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <span 
            className="text-xs font-semibold uppercase tracking-[0.2em] block mb-2"
            style={{ color: accentColor }}
          >
            Diferenciais de Atendimento
          </span>
          <h2 className="font-cinzel text-3xl sm:text-4xl font-extrabold text-white uppercase tracking-wider">
            Por que nos escolher?
          </h2>
        </div>

        {/* 3 Main Generic Highlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {data.features.map((feature, index) => (
            <div
              key={index}
              className="bg-[#121418] hover:bg-[#161920] border border-zinc-800 hover:border-zinc-700 rounded-sm p-7 transition-all flex flex-col items-center text-center card-glow"
            >
              {/* Icon Container */}
              <div 
                className="w-14 h-14 rounded-full bg-[#181C22] border flex items-center justify-center mb-5 shadow-inner"
                style={{ borderColor: 'rgba(255,255,255,0.1)' }}
              >
                {index === 0 && <Scissors className="w-6 h-6" style={{ color: accentColor }} />}
                {index === 1 && <Clock className="w-6 h-6" style={{ color: accentColor }} />}
                {index === 2 && <ShieldCheck className="w-6 h-6" style={{ color: accentColor }} />}
              </div>

              {/* Title */}
              <h3 className="font-cinzel text-lg font-bold text-white mb-2 tracking-wide">
                {feature.title}
              </h3>

              {/* Description */}
              <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Universal perks strip */}
        <div className="mt-8 py-3.5 px-6 rounded-sm bg-[#121418] border border-zinc-800/80 flex flex-wrap items-center justify-around gap-4 text-zinc-400 text-xs">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5" style={{ color: accentColor }} />
            <span>Atendimento com Horário Marcado</span>
          </div>
          <div className="hidden sm:block text-zinc-700">•</div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5" style={{ color: accentColor }} />
            <span>Materiais Esterilizados & Lâminas Descartáveis</span>
          </div>
          <div className="hidden sm:block text-zinc-700">•</div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" style={{ color: accentColor }} />
            <span>Ambiente Agradável e Climatizado</span>
          </div>
        </div>

      </div>
    </section>
  );
};
