import React from 'react';
import { Calendar, ChevronDown, Star } from 'lucide-react';
import { defaultBarbershopData } from '../data/barbershop-data';

interface HeroProps {
  onOpenBooking: () => void;
  accentColor?: string;
}

export const Hero: React.FC<HeroProps> = ({ 
  onOpenBooking,
  accentColor = '#C8A97E'
}) => {
  const data = defaultBarbershopData;

  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden bg-[#0E1013]">
      {/* Background Photography with atmospheric overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1920&q=85"
          alt="Ambiente da Barbearia"
          className="w-full h-full object-cover object-center opacity-25 filter contrast-125 brightness-90"
        />
        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E1013] via-[#0E1013]/80 to-transparent" />
        <div className="absolute inset-0 bg-radial from-transparent via-[#0E1013]/60 to-[#0E1013]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-16 text-center flex flex-col items-center">
        
        {/* Universal Google Reviews Pill */}
        <a
          href={data.address.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#161920]/90 border border-zinc-700/80 text-xs font-medium text-zinc-300 mb-6 shadow-md hover:border-zinc-500 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <span className="font-semibold text-white">{data.googleRating.score} no Google</span>
          <span className="text-zinc-500">|</span>
          <span className="text-zinc-400">Clientes Satisfeitos</span>
        </a>

        {/* Brand Headline (Tenant Name) */}
        <h1 className="font-cinzel text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-[0.16em] text-white uppercase leading-none drop-shadow-2xl">
          {data.name}
        </h1>

        {/* Decorative Divider */}
        <div className="flex items-center justify-center gap-4 my-5 w-full max-w-xs">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-zinc-600" />
          <span 
            className="text-[10px] font-semibold uppercase tracking-[0.3em]"
            style={{ color: accentColor }}
          >
            {data.tagline}
          </span>
          <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-zinc-600" />
        </div>

        {/* Subtitle - Universal and clean */}
        <p className="max-w-xl text-sm sm:text-base text-zinc-300 font-normal leading-relaxed mb-8">
          {data.subheadline}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <button
            onClick={onOpenBooking}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-sm text-xs font-bold uppercase tracking-wider text-black transition-all shadow-lg active:scale-95 cursor-pointer hover:brightness-110"
            style={{ backgroundColor: accentColor }}
          >
            <Calendar className="w-4 h-4 text-black" />
            <span>Agendar pelo WhatsApp</span>
          </button>

          <a
            href="#servicos"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-sm text-xs font-semibold uppercase tracking-wider text-zinc-300 bg-[#161920] hover:bg-[#1C2028] border border-zinc-700 transition-all cursor-pointer"
          >
            Ver Serviços & Preços
          </a>
        </div>

        {/* Scroll hint */}
        <a 
          href="#diferenciais" 
          className="mt-12 text-zinc-500 hover:text-white transition-colors flex flex-col items-center gap-1 text-[10px] uppercase tracking-widest"
        >
          <span>Conheça os diferenciais</span>
          <ChevronDown className="w-3.5 h-3.5 animate-bounce" style={{ color: accentColor }} />
        </a>

      </div>
    </section>
  );
};
