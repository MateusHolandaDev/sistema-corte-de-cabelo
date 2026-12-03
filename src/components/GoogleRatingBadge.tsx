import React from 'react';
import { Star, ExternalLink } from 'lucide-react';
import { defaultBarbershopData } from '../data/barbershop-data';

interface GoogleRatingBadgeProps {
  accentColor?: string;
}

export const GoogleRatingBadge: React.FC<GoogleRatingBadgeProps> = ({ accentColor = '#C8A97E' }) => {
  const data = defaultBarbershopData;

  return (
    <div className="py-10 bg-[#0E1013] border-t border-b border-zinc-800/80">
      <div className="max-w-4xl mx-auto px-6">
        <a
          href={data.address.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group block bg-[#15181E] hover:bg-[#1A1E24] border border-zinc-800 hover:border-zinc-700 rounded-sm p-5 sm:p-6 transition-all card-glow"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
            
            {/* Google Logo & Rating */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center shrink-0 shadow-md">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
              </div>

              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="font-mono text-xl font-bold text-white">{data.googleRating.score}</span>
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-xs font-semibold" style={{ color: accentColor }}>Google Reviews</span>
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Avaliações reais de clientes verificados no Google Maps.
                </p>
              </div>
            </div>

            {/* Direct Google Maps Action */}
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300 group-hover:text-white transition-colors shrink-0">
              <span className="underline underline-offset-4 decoration-zinc-600 group-hover:decoration-white">
                Ver avaliações no Google
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white" />
            </div>

          </div>
        </a>
      </div>
    </div>
  );
};
