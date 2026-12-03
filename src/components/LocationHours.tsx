import React from 'react';
import { MapPin, Navigation, Clock, Phone, ExternalLink } from 'lucide-react';
import { defaultBarbershopData } from '../data/barbershop-data';

interface LocationHoursProps {
  accentColor?: string;
}

export const LocationHours: React.FC<LocationHoursProps> = ({ accentColor = '#C8A97E' }) => {
  const data = defaultBarbershopData;

  return (
    <section id="localizacao" className="py-20 bg-[#0E1013] relative border-t border-zinc-800">
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <span 
            className="text-xs font-semibold uppercase tracking-[0.2em] block mb-2"
            style={{ color: accentColor }}
          >
            Fácil Acesso
          </span>
          <h2 className="font-cinzel text-3xl sm:text-4xl font-black text-white uppercase tracking-wider">
            Onde Estamos
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm mt-2">
            Venha nos visitar ou agende seu horário com antecedência.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left Column: Styled Dark Map Container */}
          <div className="lg:col-span-7 relative min-h-[320px] rounded-sm overflow-hidden border border-zinc-800 bg-[#14161C] flex flex-col justify-end p-6">
            <img
              src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1200&q=80"
              alt="Mapa"
              className="absolute inset-0 w-full h-full object-cover grayscale invert contrast-150 opacity-25"
            />
            
            <div className="relative z-10 bg-[#0F1115]/95 border border-zinc-700/80 p-5 rounded-sm max-w-md backdrop-blur-md">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accentColor }} />
                <div>
                  <span className="font-cinzel text-sm font-bold text-white block">
                    {data.name}
                  </span>
                  <span className="text-xs text-zinc-300 block mt-0.5">
                    {data.address.street}, {data.address.neighborhood} — {data.address.city}/{data.address.state}
                  </span>
                </div>
              </div>

              {/* Quick Maps buttons */}
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-zinc-800">
                <a
                  href={data.address.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 px-3 rounded-xs text-black text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all hover:brightness-110"
                  style={{ backgroundColor: accentColor }}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Google Maps
                </a>
                <a
                  href={data.address.wazeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 px-3 rounded-xs bg-[#1C2028] text-zinc-200 border border-zinc-700 text-xs font-semibold uppercase tracking-wider hover:text-white flex items-center justify-center gap-1.5 transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Waze
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Schedule & Direct Phone */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            
            <div className="bg-[#14161C] border border-zinc-800 p-6 rounded-sm">
              <div className="flex items-center gap-2.5 mb-3">
                <Clock className="w-4 h-4" style={{ color: accentColor }} />
                <h3 className="font-cinzel text-base font-bold text-white">
                  Horários de Atendimento
                </h3>
              </div>

              <div className="space-y-2 pt-2 border-t border-zinc-800 text-xs">
                {data.hours.map((schedule, i) => (
                  <div key={i} className="flex items-center justify-between py-1 border-b border-zinc-800/40 last:border-0">
                    <span className="text-zinc-300">{schedule.days}</span>
                    <span className="font-mono font-semibold" style={{ color: accentColor }}>
                      {schedule.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#14161C] border border-zinc-800 p-6 rounded-sm">
              <div className="flex items-center gap-2.5 mb-3">
                <Phone className="w-4 h-4" style={{ color: accentColor }} />
                <h3 className="font-cinzel text-base font-bold text-white">
                  Contato Direto
                </h3>
              </div>

              <div className="space-y-2 pt-2 border-t border-zinc-800 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Telefone:</span>
                  <a href={`tel:${data.phone}`} className="text-white hover:underline font-semibold">
                    {data.phone}
                  </a>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">WhatsApp:</span>
                  <a href={`https://wa.me/${data.whatsappNumber}`} target="_blank" rel="noreferrer" className="text-[#25D366] hover:underline font-semibold">
                    {data.phone}
                  </a>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
