import React, { useState, useEffect, useRef } from 'react';
import { User, Phone, CheckCircle2, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { defaultBarbershopData } from '../data/barbershop-data';
import { WhatsAppIcon } from './icons/WhatsAppIcon';

interface BookingSectionProps {
  preselectedService: string;
  accentColor?: string;
}

export const BookingSection: React.FC<BookingSectionProps> = ({ 
  preselectedService,
  accentColor = '#C8A97E'
}) => {
  const data = defaultBarbershopData;

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    service: preselectedService || data.services[0].name,
    date: '',
    time: '14:00',
    notes: ''
  });

  const [formErrors, setFormErrors] = useState<{ name?: string; phone?: string }>({});
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedService) {
      setFormData(prev => ({ ...prev, service: preselectedService }));
    }
  }, [preselectedService]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setFormData(prev => ({ ...prev, date: today }));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const errors: { name?: string; phone?: string } = {};
    let firstRef: React.RefObject<HTMLInputElement | null> | null = null;

    if (!formData.name.trim()) {
      errors.name = 'Por favor, informe seu nome.';
      firstRef = nameInputRef;
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Por favor, informe seu WhatsApp.';
      if (!firstRef) firstRef = phoneInputRef;
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      if (firstRef?.current) {
        firstRef.current.focus();
        firstRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setFormErrors({});

    let formattedDate = formData.date;
    if (formData.date) {
      const parts = formData.date.split('-');
      if (parts.length === 3) {
        formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
    }

    const message = `💈 *SOLICITAÇÃO DE AGENDAMENTO - ${data.name}*
━━━━━━━━━━━━━━━━━━━━
👤 *Cliente:* ${formData.name}
📱 *WhatsApp:* ${formData.phone}
✂️ *Serviço:* ${formData.service}
📅 *Data:* ${formattedDate}
⏰ *Horário:* ${formData.time}
${formData.notes ? `📝 *Observações:* ${formData.notes}\n` : ''}━━━━━━━━━━━━━━━━━━━━
_Enviado pelo site ${data.name}._`;

    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 },
      colors: [accentColor, '#25D366', '#FFFFFF']
    });

    setSubmitted(true);

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${data.whatsappNumber}?text=${encodedMessage}`;
    
    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
    }, 500);
  };

  return (
    <section id="agendamento" className="py-20 bg-[#0E1013] relative border-t border-zinc-800">
      <div className="max-w-3xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-lg mx-auto mb-10">
          <span 
            className="text-xs font-semibold uppercase tracking-[0.2em] block mb-2"
            style={{ color: accentColor }}
          >
            Agendamento Rápido
          </span>
          <h2 className="font-cinzel text-3xl sm:text-4xl font-black text-white uppercase tracking-wider">
            Reservar Horário
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm mt-2">
            Escolha o serviço e a data. Os dados serão enviados diretamente para o WhatsApp da barbearia.
          </p>
        </div>

        {/* Card Form */}
        <div className="bg-[#14161C] border border-zinc-800 rounded-sm p-6 sm:p-8 shadow-2xl card-glow">
          
          {submitted ? (
            <div className="text-center py-10 animate-in fade-in duration-300">
              <div 
                className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 border"
                style={{ borderColor: '#25D366', backgroundColor: 'rgba(37,211,102,0.1)' }}
              >
                <CheckCircle2 className="w-7 h-7 text-[#25D366]" />
              </div>
              <h3 className="font-cinzel text-xl font-bold text-white mb-2">
                Agendamento Pronto para Envio!
              </h3>
              <p className="text-zinc-300 text-xs sm:text-sm max-w-sm mx-auto mb-6">
                Caso a janela do WhatsApp não tenha aberto automaticamente, toque no botão abaixo:
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => {
                    const encodedMessage = encodeURIComponent(`Olá, gostaria de confirmar meu agendamento na ${data.name}!`);
                    window.open(`https://wa.me/${data.whatsappNumber}?text=${encodedMessage}`, '_blank');
                  }}
                  className="px-6 py-3 rounded-sm bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs uppercase tracking-wider transition-all inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-white" />
                  Abrir no WhatsApp
                </button>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-3 rounded-sm bg-[#1C2028] text-zinc-300 hover:text-white border border-zinc-700 text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Novo Agendamento
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Nome */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Seu Nome *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={nameInputRef}
                      type="text"
                      required
                      placeholder="Ex: João da Silva"
                      value={formData.name}
                      onChange={e => {
                        setFormData({ ...formData, name: e.target.value });
                        if (formErrors.name) setFormErrors(prev => ({ ...prev, name: undefined }));
                      }}
                      className={`w-full pl-10 pr-4 py-3 bg-[#0D0E11] border rounded-sm text-sm text-white placeholder-zinc-500 transition-colors focus:outline-none ${
                        formErrors.name 
                          ? 'border-rose-500 ring-1 ring-rose-500/50 bg-rose-950/20' 
                          : 'border-zinc-700 focus:border-zinc-500'
                      }`}
                    />
                  </div>
                  {formErrors.name && (
                    <span className="text-[11px] text-rose-400 flex items-center gap-1 mt-1.5 animate-in fade-in font-medium">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {formErrors.name}
                    </span>
                  )}
                </div>

                {/* WhatsApp */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    WhatsApp para Contato *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={phoneInputRef}
                      type="tel"
                      required
                      placeholder="Ex: (11) 98765-4321"
                      value={formData.phone}
                      onChange={e => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (formErrors.phone) setFormErrors(prev => ({ ...prev, phone: undefined }));
                      }}
                      className={`w-full pl-10 pr-4 py-3 bg-[#0D0E11] border rounded-sm text-sm text-white placeholder-zinc-500 transition-colors focus:outline-none ${
                        formErrors.phone 
                          ? 'border-rose-500 ring-1 ring-rose-500/50 bg-rose-950/20' 
                          : 'border-zinc-700 focus:border-zinc-500'
                      }`}
                    />
                  </div>
                  {formErrors.phone && (
                    <span className="text-[11px] text-rose-400 flex items-center gap-1 mt-1.5 animate-in fade-in font-medium">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {formErrors.phone}
                    </span>
                  )}
                </div>
              </div>

              {/* Serviço */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Serviço Desejado *
                </label>
                <select
                  value={formData.service}
                  onChange={e => setFormData({ ...formData, service: e.target.value })}
                  className="w-full px-3.5 py-3 bg-[#0D0E11] border border-zinc-700 focus:outline-none rounded-sm text-sm text-white transition-colors cursor-pointer appearance-none"
                  style={{ borderColor: 'rgba(255,255,255,0.12)' }}
                >
                  {data.services.map(s => (
                    <option key={s.id} value={s.name} className="bg-[#14161C] text-white">
                      {s.name} — R$ {s.price},00
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Data */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Data Desejada *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3.5 py-3 bg-[#0D0E11] border border-zinc-700 focus:outline-none rounded-sm text-sm text-white transition-colors"
                    style={{ borderColor: 'rgba(255,255,255,0.12)' }}
                  />
                </div>

                {/* Horário */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Horário de Preferência *
                  </label>
                  <select
                    value={formData.time}
                    onChange={e => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-3.5 py-3 bg-[#0D0E11] border border-zinc-700 focus:outline-none rounded-sm text-sm text-white transition-colors cursor-pointer appearance-none"
                    style={{ borderColor: 'rgba(255,255,255,0.12)' }}
                  >
                    {['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'].map(h => (
                      <option key={h} value={h} className="bg-[#14161C] text-white">
                        {h} hrs
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Botão de Envio com Ícone Oficial do WhatsApp */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-4 rounded-sm text-xs font-bold uppercase tracking-wider text-black flex items-center justify-center gap-2.5 hover:brightness-110 active:scale-[0.99] transition-all shadow-md cursor-pointer"
                  style={{ backgroundColor: accentColor }}
                >
                  <WhatsAppIcon className="w-4 h-4 fill-black" />
                  <span>Confirmar & Abrir no WhatsApp</span>
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </section>
  );
};
