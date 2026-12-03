import React, { useState } from 'react';
import { X } from 'lucide-react';
import { defaultBarbershopData } from '../data/barbershop-data';
import { WhatsAppIcon } from './icons/WhatsAppIcon';

export const FloatingWhatsApp: React.FC = () => {
  const [showTooltip, setShowTooltip] = useState(true);
  const data = defaultBarbershopData;

  const whatsappUrl = `https://wa.me/${data.whatsappNumber}?text=${encodeURIComponent(
    'Olá! Estive no site da ' + data.name + ' e gostaria de agendar um horário.'
  )}`;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-end gap-3 pointer-events-auto">
      {/* Tooltip speech bubble */}
      {showTooltip && (
        <div className="relative bg-[#181A20] text-white border border-zinc-700 py-2.5 px-4 rounded-sm shadow-2xl text-xs flex items-center gap-3 animate-bounce shadow-black">
          <div>
            <span className="font-bold text-[#25D366] block flex items-center gap-1">
              <WhatsAppIcon className="w-3.5 h-3.5 fill-[#25D366]" />
              WhatsApp Oficial
            </span>
            <span className="text-zinc-300 text-[11px]">Agende seu corte agora</span>
          </div>
          <button 
            onClick={() => setShowTooltip(false)}
            className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
            aria-label="Fechar dica"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Button with Official WhatsApp Icon */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white flex items-center justify-center shadow-2xl shadow-[#25D366]/40 hover:scale-110 active:scale-95 transition-all group cursor-pointer"
        aria-label="Abrir conversa oficial no WhatsApp"
        title="Falar no WhatsApp"
      >
        <WhatsAppIcon className="w-7 h-7 fill-white group-hover:scale-105 transition-transform" />
      </a>
    </div>
  );
};
