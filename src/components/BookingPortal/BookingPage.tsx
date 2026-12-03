import React, { useState, useRef } from 'react';
import { 
  Scissors, Clock, User, Phone, Check, 
  ArrowLeft, ArrowRight, CreditCard, Banknote, QrCode, 
  MapPin, CheckCircle2, Copy, ChevronDown, Sparkles, Calendar, AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { defaultBarbershopData, type ServiceItem } from '../../data/barbershop-data';
import { WhatsAppIcon } from '../icons/WhatsAppIcon';
import { themes, type ThemePalette } from '../../types/theme';
import { useBarbershop } from '../../context/BarbershopContext';

interface BookingPageProps {
  currentTheme: ThemePalette;
  onThemeChange: (theme: ThemePalette) => void;
  onNavigateHome: () => void;
}

const mockBarbers = [
  { 
    id: 'any', 
    name: 'Primeiro Disponível', 
    role: 'Qualquer Barbeiro', 
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', 
    badge: 'Mais Rápido',
    desc: 'Atendimento imediato com o primeiro profissional que liberar a cadeira.'
  },
  { 
    id: 'barber-1', 
    name: 'Marcos Silva', 
    role: 'Especialista em Cortes & Fade', 
    photo: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=200&q=80', 
    badge: 'Top Avaliado',
    desc: 'Referência em cortes modernos, degradês e alinhamento milimétrico.'
  },
  { 
    id: 'barber-2', 
    name: 'Gabriel Torres', 
    role: 'Mestre em Barba & Visagismo', 
    photo: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=200&q=80', 
    badge: 'Barboterapia',
    desc: 'Especialista em barboterapia com toalha quente e desenho de barba.'
  }
];

// Generate next 7 days for the interactive calendar strip
const getNextDays = () => {
  const days = [];
  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(today.getDate() + i);
    days.push({
      dateStr: d.toISOString().split('T')[0],
      dayOfWeek: i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : weekDays[d.getDay()],
      dayNumber: d.getDate(),
      month: months[d.getMonth()],
      isAvailable: d.getDay() !== 0 // Domingo fechado para realismo
    });
  }
  return days;
};

// Available time slots with realistic occupied states
const morningSlots = [
  { time: '09:00', available: true },
  { time: '09:45', available: true },
  { time: '10:30', available: false }, // booked
  { time: '11:15', available: true }
];

const afternoonSlots = [
  { time: '13:00', available: true },
  { time: '13:45', available: true },
  { time: '14:30', available: false }, // booked
  { time: '15:15', available: true },
  { time: '16:00', available: true },
  { time: '16:45', available: false }, // booked
  { time: '17:30', available: true }
];

const eveningSlots = [
  { time: '18:15', available: true },
  { time: '19:00', available: true },
  { time: '19:45', available: false } // booked
];

export const BookingPage: React.FC<BookingPageProps> = ({
  currentTheme,
  onThemeChange,
  onNavigateHome
}) => {
  const { config, barbers, addBooking } = useBarbershop();
  const data = config;
  const themeConfig = themes[currentTheme];
  const calendarDays = getNextDays();

  // Wizard state: 1: Serviços, 2: Profissional, 3: Data & Horário, 4: Pagamento & Confirmação, 5: Sucesso
  const [step, setStep] = useState<number>(1);

  // Form selections
  const [selectedService, setSelectedService] = useState<ServiceItem>(data.services[0] || defaultBarbershopData.services[0]);
  const [selectedBarber, setSelectedBarber] = useState(barbers[0] || mockBarbers[0]);
  const [selectedDate, setSelectedDate] = useState<string>(calendarDays[0].dateStr);
  const [selectedTime, setSelectedTime] = useState<string>('09:45');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'local' | 'pix' | 'card'>('local');
  const [pixCopied, setPixCopied] = useState(false);

  // Field validation and focus refs (Professional UX validation without native popups)
  const [formErrors, setFormErrors] = useState<{ name?: string; phone?: string; general?: string }>({});
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  // Masking for Brazilian Phone Number
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 11) val = val.slice(0, 11);
    if (val.length > 6) {
      val = `(${val.slice(0, 2)}) ${val.slice(2, 7)}-${val.slice(7)}`;
    } else if (val.length > 2) {
      val = `(${val.slice(0, 2)}) ${val.slice(2)}`;
    } else if (val.length > 0) {
      val = `(${val}`;
    }
    setClientPhone(val);
    if (formErrors.phone) {
      setFormErrors(prev => ({ ...prev, phone: undefined, general: undefined }));
    }
  };

  // Handler to advance steps with validation
  const handleNextStep = () => {
    if (step === 3 && (!selectedDate || !selectedTime)) {
      return;
    }
    if (step === 4) {
      const errors: { name?: string; phone?: string; general?: string } = {};
      let firstRef: React.RefObject<HTMLInputElement | null> | null = null;

      if (!clientName.trim()) {
        errors.name = 'Por favor, informe seu nome completo.';
        firstRef = nameInputRef;
      }
      if (!clientPhone.trim() || clientPhone.trim().length < 14) {
        errors.phone = 'Informe seu número de WhatsApp com DDD.';
        if (!firstRef) firstRef = phoneInputRef;
      }

      if (Object.keys(errors).length > 0) {
        errors.general = 'Preencha os campos obrigatórios em destaque para confirmar seu horário.';
        setFormErrors(errors);
        if (firstRef?.current) {
          firstRef.current.focus();
          firstRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      setFormErrors({});

      // Register the booking in the shared state (immediately visible in Admin Dashboard!)
      addBooking({
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim(),
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        servicePrice: selectedService.price,
        serviceDuration: selectedService.duration,
        barberId: selectedBarber.id,
        barberName: selectedBarber.name,
        date: selectedDate,
        time: selectedTime,
        paymentMethod
      });

      // Confirm booking with celebratory confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: [themeConfig.accent, '#25D366', '#FFFFFF']
      });
      setStep(5);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setStep(prev => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevStep = () => {
    setStep(prev => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Format date readable
  const getFormattedDate = (dateString: string) => {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateString;
  };

  const handleCopyPix = () => {
    navigator.clipboard.writeText('00020126580014br.gov.bcb.pix0136barbeariamodelo-pix-chave-aleatoria5204000053039865405' + selectedService.price + '5802BR5913Barbearia Mod6009Sao Paulo62070503***6304E2D1');
    setPixCopied(true);
    setTimeout(() => setPixCopied(false), 3000);
  };

  const openWhatsAppConfirmation = () => {
    const message = `💈 *NOVO AGENDAMENTO CONFIRMADO - ${data.name}*
━━━━━━━━━━━━━━━━━━━━
👤 *Cliente:* ${clientName}
📱 *WhatsApp:* ${clientPhone}
✂️ *Serviço:* ${selectedService.name} (R$ ${selectedService.price},00)
👨‍💼 *Profissional:* ${selectedBarber.name}
📅 *Data:* ${getFormattedDate(selectedDate)}
⏰ *Horário:* ${selectedTime}
💳 *Pagamento:* ${paymentMethod === 'local' ? 'Na Barbearia (No momento do corte)' : paymentMethod === 'pix' ? 'Pix Antecipado (Pago)' : 'Cartão de Crédito Online'}
📍 *Local:* ${data.address.street}, ${data.address.neighborhood}
━━━━━━━━━━━━━━━━━━━━
_Agendamento realizado via Portal Online ${data.name}._`;

    window.open(`https://wa.me/${data.whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div 
      className="min-h-screen text-[#EDEDED] font-sans antialiased flex flex-col justify-between transition-colors duration-300 relative selection:bg-zinc-800"
      style={{ backgroundColor: themeConfig.bgMain }}
    >
      {/* Top Portal Header */}
      <header className="bg-[#0A0B0E]/95 border-b border-zinc-800/80 py-3 px-4 sm:px-6 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          
          {/* Brand & Home Navigation */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={onNavigateHome}
              className="p-2 -ml-1 rounded-sm hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer active:scale-95"
              title="Voltar para a página principal"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <div 
                className="w-7 h-7 rounded-xs flex items-center justify-center p-[1px]"
                style={{ background: `linear-gradient(135deg, ${themeConfig.accent}, #222)` }}
              >
                <div className="w-full h-full bg-[#0A0B0E] flex items-center justify-center">
                  <Scissors className="w-3.5 h-3.5" style={{ color: themeConfig.accent }} />
                </div>
              </div>
              <div>
                <span className="font-cinzel text-xs sm:text-sm font-black tracking-wider text-white block leading-tight">
                  {data.name}
                </span>
                <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                  <MapPin className="w-2.5 h-2.5" />
                  {data.address.neighborhood}
                </span>
              </div>
            </div>
          </div>

          {/* Direct WhatsApp Assistance & Palette */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme switcher */}
            <div className="flex items-center gap-1.5 bg-[#14161C] px-2 py-1 rounded-full border border-zinc-700/80">
              {(['champagne', 'titanium', 'terracotta'] as ThemePalette[]).map((tKey) => (
                <button
                  key={tKey}
                  onClick={() => onThemeChange(tKey)}
                  className={`w-3 h-3 rounded-full transition-transform cursor-pointer ${
                    currentTheme === tKey ? 'scale-125 ring-1 ring-white' : 'opacity-60'
                  }`}
                  style={{ backgroundColor: themes[tKey].accent }}
                  title={`Tema ${themes[tKey].name}`}
                />
              ))}
            </div>

            <a
              href={`https://wa.me/${data.whatsappNumber}?text=${encodeURIComponent('Olá! Estou com uma dúvida sobre o agendamento online.')}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#161820] border border-zinc-700/80 text-[11px] text-zinc-300 hover:text-white transition-colors"
            >
              <WhatsAppIcon className="w-3.5 h-3.5 fill-[#25D366]" />
              <span className="hidden sm:inline">Ajuda</span>
            </a>
          </div>

        </div>
      </header>

      {/* Main Booking Container - pb-28 on mobile guarantees content peeks behind sticky bottom bar */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-5 sm:py-8 pb-28 sm:pb-12">
        
        {/* Stepper Header (Optimized for Mobile Ergonomics) */}
        {step <= 4 && (
          <div className="mb-6 sm:mb-8">
            {/* Desktop step titles */}
            <div className="hidden sm:flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
              <span className={step >= 1 ? 'text-white' : ''}>1. Serviço</span>
              <span className={step >= 2 ? 'text-white' : ''}>2. Profissional</span>
              <span className={step >= 3 ? 'text-white' : ''}>3. Data & Hora</span>
              <span className={step >= 4 ? 'text-white' : ''}>4. Pagamento</span>
            </div>

            {/* Mobile compact step header */}
            <div className="flex sm:hidden items-center justify-between text-xs mb-2">
              <span className="font-bold text-white flex items-center gap-1.5">
                <span 
                  className="w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center text-black"
                  style={{ backgroundColor: themeConfig.accent }}
                >
                  {step}
                </span>
                {step === 1 && 'Escolha o Serviço'}
                {step === 2 && 'Escolha o Barbeiro'}
                {step === 3 && 'Escolha Data & Horário'}
                {step === 4 && 'Identificação & Pagamento'}
              </span>
              <span className="text-[11px] text-zinc-400 font-mono">Passo {step} de 4</span>
            </div>

            {/* Glowing progress line */}
            <div className="w-full h-1.5 bg-[#1A1D24] rounded-full overflow-hidden">
              <div 
                className="h-full transition-all duration-300 rounded-full shadow-sm"
                style={{ 
                  width: `${(step / 4) * 100}%`,
                  backgroundColor: themeConfig.accent 
                }}
              />
            </div>
          </div>
        )}

        {/* STEP 1: Escolha do Serviço */}
        {step === 1 && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div>
              <span 
                className="text-xs font-semibold uppercase tracking-widest block mb-1"
                style={{ color: themeConfig.accent }}
              >
                Passo 1 de 4
              </span>
              <h1 className="font-cinzel text-2xl sm:text-3xl font-black text-white">
                Selecione o Serviço
              </h1>
              <p className="text-zinc-400 text-xs sm:text-sm mt-1">
                Toque no serviço desejado para conferir duração e valores.
              </p>
            </div>

            {/* Service Header Info */}
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800/80">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Menu de Atendimentos
              </span>
              <span className="text-[11px] font-mono text-zinc-500">
                {data.services.length} opções disponíveis
              </span>
            </div>

            {/* Harmonious, Perfectly Aligned Services List */}
            <div className="space-y-3">
              {data.services.map((service) => {
                const isSelected = selectedService.id === service.id;
                return (
                  <div
                    key={service.id}
                    onClick={() => setSelectedService(service)}
                    className={`p-4 rounded-sm border transition-all cursor-pointer flex items-center justify-between gap-4 active:scale-[0.99] min-h-[76px] ${
                      isSelected
                        ? 'bg-[#181C24] shadow-md'
                        : 'bg-[#121419] hover:bg-[#161920] border-zinc-800/80'
                    }`}
                    style={{
                      borderColor: isSelected ? themeConfig.accent : undefined,
                      boxShadow: isSelected ? `0 0 0 1px ${themeConfig.accent}` : undefined
                    }}
                  >
                    <div className="flex items-start gap-3.5">
                      <div 
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                          isSelected ? 'border-transparent' : 'border-zinc-600'
                        }`}
                        style={{ backgroundColor: isSelected ? themeConfig.accent : 'transparent' }}
                      >
                        {isSelected && <Check className="w-3 h-3 text-black stroke-[3]" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-sm text-white">{service.name}</h3>
                          {service.popular && (
                            <span 
                              className="px-1.5 py-0.5 rounded-xs text-[9px] font-black uppercase tracking-wider bg-zinc-800"
                              style={{ color: themeConfig.accent }}
                            >
                              Popular
                            </span>
                          )}
                          <span className="text-[10px] uppercase font-semibold text-zinc-500 bg-zinc-900/90 px-1.5 py-0.5 rounded-xs border border-zinc-800">
                            {service.category}
                          </span>
                        </div>
                        <p className="text-zinc-400 text-xs mt-1 line-clamp-1 leading-relaxed">
                          {service.description}
                        </p>
                        <span className="text-zinc-500 text-[11px] flex items-center gap-1 mt-1 font-mono">
                          <Clock className="w-3 h-3" />
                          {service.duration}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-base font-mono font-bold text-white block">
                        R$ {service.price},00
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Visual continuity hint for mobile */}
            <div className="text-center py-2 sm:hidden flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
              <ChevronDown className="w-3.5 h-3.5 animate-bounce" style={{ color: themeConfig.accent }} />
              <span>Role para explorar mais serviços</span>
            </div>

            {/* Desktop Action Button (hidden on mobile, handled by sticky bottom bar) */}
            <div className="hidden sm:flex pt-4 justify-end">
              <button
                onClick={handleNextStep}
                className="px-8 py-3.5 rounded-sm text-xs font-bold uppercase tracking-wider text-black flex items-center gap-2 cursor-pointer transition-all hover:brightness-110 active:scale-95 shadow-lg"
                style={{ backgroundColor: themeConfig.accent }}
              >
                <span>Avançar para Barbeiro</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Escolha do Profissional (Lista Vertical com Rolagem Natural) */}
        {step === 2 && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div>
              <span 
                className="text-xs font-semibold uppercase tracking-widest block mb-1"
                style={{ color: themeConfig.accent }}
              >
                Passo 2 de 4
              </span>
              <h1 className="font-cinzel text-2xl sm:text-3xl font-black text-white">
                Escolha o Barbeiro
              </h1>
              <p className="text-zinc-400 text-xs sm:text-sm mt-1">
                Selecione o profissional de sua preferência ou o primeiro disponível.
              </p>
            </div>

            {/* Header info */}
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800/80">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Profissionais Disponíveis
              </span>
              <span className="text-[11px] font-mono text-zinc-500">
                {barbers.filter(b => b.active).length} opções
              </span>
            </div>

            {/* Vertical Barbers List: Clean layout with prominent photo and only the name */}
            <div className="space-y-3">
              {barbers.filter(b => b.active).map((barber) => {
                const isSelected = selectedBarber.id === barber.id;
                return (
                  <div
                    key={barber.id}
                    onClick={() => setSelectedBarber(barber)}
                    className={`p-4 rounded-sm border transition-all cursor-pointer flex items-center justify-between gap-4 active:scale-[0.99] min-h-[92px] ${
                      isSelected
                        ? 'bg-[#181C24] shadow-md'
                        : 'bg-[#121419] hover:bg-[#161920] border-zinc-800/80'
                    }`}
                    style={{
                      borderColor: isSelected ? themeConfig.accent : undefined,
                      boxShadow: isSelected ? `0 0 0 1px ${themeConfig.accent}` : undefined
                    }}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {/* Radio Checkbox */}
                      <div 
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? 'border-transparent' : 'border-zinc-600'
                        }`}
                        style={{ backgroundColor: isSelected ? themeConfig.accent : 'transparent' }}
                      >
                        {isSelected && <Check className="w-3 h-3 text-black stroke-[3]" />}
                      </div>

                      {/* Prominent Barber Photo */}
                      <div className="relative shrink-0">
                        <img
                          src={barber.photo}
                          alt={barber.name}
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 shadow-md"
                          style={{ borderColor: isSelected ? themeConfig.accent : 'rgba(255,255,255,0.15)' }}
                        />
                      </div>

                      {/* Only the Barber Name */}
                      <div className="min-w-0">
                        <h3 className="font-cinzel font-bold text-base sm:text-lg text-white">
                          {barber.name}
                        </h3>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Navigation Buttons */}
            <div className="hidden sm:flex pt-4 items-center justify-between gap-3">
              <button
                onClick={handlePrevStep}
                className="px-6 py-3 rounded-sm border border-zinc-700 text-xs font-semibold uppercase tracking-wider text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                Voltar
              </button>
              <button
                onClick={handleNextStep}
                className="px-8 py-3.5 rounded-sm text-xs font-bold uppercase tracking-wider text-black flex items-center gap-2 cursor-pointer transition-all hover:brightness-110 active:scale-95 shadow-lg"
                style={{ backgroundColor: themeConfig.accent }}
              >
                <span>Avançar para Horários</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Calendário e Horários (Espaçamento Amplo e Confortável) */}
        {step === 3 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <span 
                className="text-xs font-semibold uppercase tracking-widest block mb-1"
                style={{ color: themeConfig.accent }}
              >
                Passo 3 de 4
              </span>
              <h1 className="font-cinzel text-2xl sm:text-3xl font-black text-white">
                Escolha a Data & Horário
              </h1>
              <p className="text-zinc-400 text-xs sm:text-sm mt-1">
                Selecione o melhor dia e horário disponível na agenda de <strong>{selectedBarber.name}</strong>.
              </p>
            </div>

            {/* Seletor de Data com Espaçamento Amplo e Generoso */}
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-800/80">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" style={{ color: themeConfig.accent }} />
                  Dias Disponíveis
                </span>
                <span className="text-[11px] font-mono text-zinc-400">
                  {getFormattedDate(selectedDate)}
                </span>
              </div>

              {/* Rail de Dias com Espaçamento Confortável */}
              <div className="flex sm:grid sm:grid-cols-7 gap-3 overflow-x-auto py-2.5 px-1 scrollbar-none snap-x snap-mandatory">
                {calendarDays.map((day) => {
                  const isSelected = selectedDate === day.dateStr;
                  return (
                    <button
                      key={day.dateStr}
                      disabled={!day.isAvailable}
                      onClick={() => setSelectedDate(day.dateStr)}
                      className={`w-[82px] min-w-[82px] sm:w-auto sm:min-w-0 shrink-0 snap-start py-4 px-2.5 rounded-sm border flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 min-h-[92px] ${
                        !day.isAvailable
                          ? 'opacity-30 cursor-not-allowed bg-[#0E1013] border-zinc-800'
                          : isSelected
                            ? 'bg-[#181C24] shadow-lg scale-105'
                            : 'bg-[#121419] hover:bg-[#161920] border-zinc-800'
                      }`}
                      style={{
                        borderColor: isSelected ? themeConfig.accent : undefined,
                        boxShadow: isSelected ? `0 0 0 1px ${themeConfig.accent}` : undefined
                      }}
                    >
                      <span className={`text-[11px] uppercase tracking-wider font-semibold mb-1.5 ${isSelected ? 'text-white font-bold' : 'text-zinc-400'}`}>
                        {day.dayOfWeek}
                      </span>
                      <span className="font-mono text-2xl font-bold text-white my-0.5">
                        {day.dayNumber}
                      </span>
                      <span className="text-[10px] uppercase tracking-widest text-zinc-500 mt-1">
                        {day.month}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slots Container com Espaçamento Generoso */}
            <div className="bg-[#121419] border border-zinc-800 rounded-sm p-4 sm:p-6 space-y-6 mt-6">
              
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                <span className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <Clock className="w-4 h-4" style={{ color: themeConfig.accent }} />
                  Horários para {getFormattedDate(selectedDate)}
                </span>
                <span className="text-[11px] font-mono text-zinc-400">
                  {selectedTime ? `Selecionado: ${selectedTime}` : 'Escolha um horário'}
                </span>
              </div>

              {/* Manhã */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    ☀️ Manhã
                  </span>
                  <span className="text-[10px] text-zinc-500">09:00 - 12:00</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {morningSlots.map((slot) => (
                    <button
                      key={slot.time}
                      disabled={!slot.available}
                      onClick={() => setSelectedTime(slot.time)}
                      className={`min-h-[44px] py-2.5 rounded-xs text-xs font-mono font-semibold transition-all cursor-pointer flex items-center justify-center active:scale-95 ${
                        !slot.available
                          ? 'bg-[#0B0C0E] text-zinc-600 line-through cursor-not-allowed opacity-60'
                          : selectedTime === slot.time
                            ? 'text-black font-bold shadow-md'
                            : 'bg-[#181C24] text-zinc-200 hover:text-white border border-zinc-700/60'
                      }`}
                      style={{
                        backgroundColor: selectedTime === slot.time ? themeConfig.accent : undefined
                      }}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tarde */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    🌤️ Tarde
                  </span>
                  <span className="text-[10px] text-zinc-500">13:00 - 18:00</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {afternoonSlots.map((slot) => (
                    <button
                      key={slot.time}
                      disabled={!slot.available}
                      onClick={() => setSelectedTime(slot.time)}
                      className={`min-h-[44px] py-2.5 rounded-xs text-xs font-mono font-semibold transition-all cursor-pointer flex items-center justify-center active:scale-95 ${
                        !slot.available
                          ? 'bg-[#0B0C0E] text-zinc-600 line-through cursor-not-allowed opacity-60'
                          : selectedTime === slot.time
                            ? 'text-black font-bold shadow-md'
                            : 'bg-[#181C24] text-zinc-200 hover:text-white border border-zinc-700/60'
                      }`}
                      style={{
                        backgroundColor: selectedTime === slot.time ? themeConfig.accent : undefined
                      }}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Noite */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    🌙 Noite
                  </span>
                  <span className="text-[10px] text-zinc-500">18:00 - 20:00</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {eveningSlots.map((slot) => (
                    <button
                      key={slot.time}
                      disabled={!slot.available}
                      onClick={() => setSelectedTime(slot.time)}
                      className={`min-h-[44px] py-2.5 rounded-xs text-xs font-mono font-semibold transition-all cursor-pointer flex items-center justify-center active:scale-95 ${
                        !slot.available
                          ? 'bg-[#0B0C0E] text-zinc-600 line-through cursor-not-allowed opacity-60'
                          : selectedTime === slot.time
                            ? 'text-black font-bold shadow-md'
                            : 'bg-[#181C24] text-zinc-200 hover:text-white border border-zinc-700/60'
                      }`}
                      style={{
                        backgroundColor: selectedTime === slot.time ? themeConfig.accent : undefined
                      }}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Desktop Navigation Buttons */}
            <div className="hidden sm:flex pt-4 items-center justify-between gap-3">
              <button
                onClick={handlePrevStep}
                className="px-6 py-3 rounded-sm border border-zinc-700 text-xs font-semibold uppercase tracking-wider text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                Voltar
              </button>
              <button
                onClick={handleNextStep}
                className="px-8 py-3.5 rounded-sm text-xs font-bold uppercase tracking-wider text-black flex items-center gap-2 cursor-pointer transition-all hover:brightness-110 active:scale-95 shadow-lg"
                style={{ backgroundColor: themeConfig.accent }}
              >
                <span>Avançar para Pagamento</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Dados do Cliente & Método de Pagamento */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <span 
                className="text-xs font-semibold uppercase tracking-widest block mb-1"
                style={{ color: themeConfig.accent }}
              >
                Passo 4 de 4
              </span>
              <h1 className="font-cinzel text-2xl sm:text-3xl font-black text-white">
                Identificação & Pagamento
              </h1>
              <p className="text-zinc-400 text-xs sm:text-sm mt-1">
                Informe seus dados para contato e escolha a melhor forma de pagamento.
              </p>
            </div>

            {/* Resumo do Atendimento */}
            <div className="bg-[#121419] border border-zinc-800 rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block">
                  Resumo do Agendamento
                </span>
                <h3 className="font-bold text-sm text-white mt-0.5">{selectedService.name}</h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Com <strong>{selectedBarber.name}</strong> • {getFormattedDate(selectedDate)} às {selectedTime}
                </p>
              </div>

              <div className="text-right sm:border-l sm:border-zinc-800 sm:pl-6">
                <span className="text-[10px] uppercase text-zinc-500 block">Total a Pagar</span>
                <span className="text-xl font-mono font-bold text-white" style={{ color: themeConfig.accent }}>
                  R$ {selectedService.price},00
                </span>
              </div>
            </div>

            {/* Inline Error Banner if Validation Fails */}
            {formErrors.general && (
              <div className="p-3.5 rounded-sm bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2.5 animate-in fade-in slide-in-from-top-1">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{formErrors.general}</span>
              </div>
            )}

            {/* Inputs de Identificação - text-base prevents iOS Safari zoom bug */}
            <div className="bg-[#121419] border border-zinc-800 rounded-sm p-4 sm:p-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-300 block pb-2 border-b border-zinc-800">
                Seus Dados
              </span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Seu Nome Completo *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={nameInputRef}
                      type="text"
                      required
                      autoComplete="name"
                      inputMode="text"
                      placeholder="Ex: Carlos Oliveira"
                      value={clientName}
                      onChange={e => {
                        setClientName(e.target.value);
                        if (formErrors.name) {
                          setFormErrors(prev => ({ ...prev, name: undefined, general: undefined }));
                        }
                      }}
                      className={`w-full pl-10 pr-4 py-3 bg-[#0B0C0E] border rounded-sm text-base sm:text-sm text-white placeholder-zinc-500 min-h-[48px] transition-all focus:outline-none ${
                        formErrors.name 
                          ? 'border-rose-500 ring-1 ring-rose-500/60 bg-rose-950/20' 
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

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    WhatsApp para Lembrete *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={phoneInputRef}
                      type="tel"
                      required
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="(11) 98765-4321"
                      value={clientPhone}
                      onChange={handlePhoneChange}
                      className={`w-full pl-10 pr-4 py-3 bg-[#0B0C0E] border rounded-sm text-base sm:text-sm text-white placeholder-zinc-500 min-h-[48px] transition-all focus:outline-none ${
                        formErrors.phone 
                          ? 'border-rose-500 ring-1 ring-rose-500/60 bg-rose-950/20' 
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
            </div>

            {/* Opções de Pagamento */}
            <div className="bg-[#121419] border border-zinc-800 rounded-sm p-4 sm:p-5 space-y-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-300 block">
                  Forma de Pagamento
                </span>
                <span className="text-[11px] text-zinc-500">
                  Você pode pagar no local ou antecipar online para agilizar seu atendimento.
                </span>
              </div>

              <div className="space-y-3">
                {/* Opção 1: Pagar na Barbearia */}
                <div
                  onClick={() => setPaymentMethod('local')}
                  className={`p-4 rounded-sm border transition-all cursor-pointer flex items-center justify-between active:scale-[0.99] min-h-[64px] ${
                    paymentMethod === 'local'
                      ? 'bg-[#181C24] shadow-md ring-1'
                      : 'bg-[#0E1013] hover:bg-[#161920] border-zinc-800'
                  }`}
                  style={{ 
                    borderColor: paymentMethod === 'local' ? themeConfig.accent : undefined,
                    boxShadow: paymentMethod === 'local' ? `0 0 0 1px ${themeConfig.accent}` : undefined
                  }}
                >
                  <div className="flex items-center gap-3.5">
                    <div 
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        paymentMethod === 'local' ? 'border-transparent' : 'border-zinc-600'
                      }`}
                      style={{ backgroundColor: paymentMethod === 'local' ? themeConfig.accent : 'transparent' }}
                    >
                      {paymentMethod === 'local' && <Check className="w-3 h-3 text-black stroke-[3]" />}
                    </div>
                    <div>
                      <span className="font-bold text-sm text-white flex items-center gap-2">
                        <Banknote className="w-4 h-4 text-emerald-400" />
                        Pagar no local (Após o corte)
                      </span>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Pague na recepção via Pix, Cartão ou Dinheiro.
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase font-bold text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded-xs shrink-0">
                    Sem taxa
                  </span>
                </div>

                {/* Opção 2: Pagar Antecipado com Pix */}
                <div
                  onClick={() => setPaymentMethod('pix')}
                  className={`p-4 rounded-sm border transition-all cursor-pointer flex items-center justify-between active:scale-[0.99] min-h-[64px] ${
                    paymentMethod === 'pix'
                      ? 'bg-[#181C24] shadow-md ring-1'
                      : 'bg-[#0E1013] hover:bg-[#161920] border-zinc-800'
                  }`}
                  style={{ 
                    borderColor: paymentMethod === 'pix' ? themeConfig.accent : undefined,
                    boxShadow: paymentMethod === 'pix' ? `0 0 0 1px ${themeConfig.accent}` : undefined
                  }}
                >
                  <div className="flex items-center gap-3.5">
                    <div 
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        paymentMethod === 'pix' ? 'border-transparent' : 'border-zinc-600'
                      }`}
                      style={{ backgroundColor: paymentMethod === 'pix' ? themeConfig.accent : 'transparent' }}
                    >
                      {paymentMethod === 'pix' && <Check className="w-3 h-3 text-black stroke-[3]" />}
                    </div>
                    <div>
                      <span className="font-bold text-sm text-white flex items-center gap-2">
                        <QrCode className="w-4 h-4 text-teal-400" />
                        Pix Antecipado (Aprovação Imediata)
                      </span>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Garante sua cadeira com antecedência. O QR Code é gerado após confirmar.
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase font-bold text-teal-400 bg-teal-950/60 border border-teal-800/40 px-2 py-0.5 rounded-xs shrink-0">
                    Mais Rápido
                  </span>
                </div>

                {/* Opção 3: Cartão de Crédito Online */}
                <div
                  onClick={() => setPaymentMethod('card')}
                  className={`p-4 rounded-sm border transition-all cursor-pointer flex items-center justify-between active:scale-[0.99] min-h-[64px] ${
                    paymentMethod === 'card'
                      ? 'bg-[#181C24] shadow-md ring-1'
                      : 'bg-[#0E1013] hover:bg-[#161920] border-zinc-800'
                  }`}
                  style={{ 
                    borderColor: paymentMethod === 'card' ? themeConfig.accent : undefined,
                    boxShadow: paymentMethod === 'card' ? `0 0 0 1px ${themeConfig.accent}` : undefined
                  }}
                >
                  <div className="flex items-center gap-3.5">
                    <div 
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        paymentMethod === 'card' ? 'border-transparent' : 'border-zinc-600'
                      }`}
                      style={{ backgroundColor: paymentMethod === 'card' ? themeConfig.accent : 'transparent' }}
                    >
                      {paymentMethod === 'card' && <Check className="w-3 h-3 text-black stroke-[3]" />}
                    </div>
                    <div>
                      <span className="font-bold text-sm text-white flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-blue-400" />
                        Cartão de Crédito Online
                      </span>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Pagamento digital seguro (Visa, Mastercard, Elo).
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase font-bold text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded-xs shrink-0">
                    Em até 2x
                  </span>
                </div>
              </div>
            </div>

            {/* Desktop Navigation Buttons */}
            <div className="hidden sm:flex pt-4 items-center justify-between gap-3">
              <button
                onClick={handlePrevStep}
                className="px-6 py-3 rounded-sm border border-zinc-700 text-xs font-semibold uppercase tracking-wider text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                Voltar
              </button>
              <button
                onClick={handleNextStep}
                className="px-8 py-3.5 rounded-sm text-xs font-bold uppercase tracking-wider text-black flex items-center gap-2 cursor-pointer transition-all hover:brightness-110 active:scale-95 shadow-xl"
                style={{ backgroundColor: themeConfig.accent }}
              >
                <CheckCircle2 className="w-4 h-4 text-black" />
                <span>Confirmar Meu Horário</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: Sucesso / Voucher do Agendamento */}
        {step === 5 && (
          <div className="max-w-xl mx-auto space-y-6 animate-in zoom-in-95 duration-300">
            
            {/* Success Card Header */}
            <div className="text-center py-4 sm:py-6">
              <div 
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 border shadow-lg"
                style={{ borderColor: '#25D366', backgroundColor: 'rgba(37,211,102,0.1)' }}
              >
                <CheckCircle2 className="w-8 h-8 text-[#25D366]" />
              </div>
              <h1 className="font-cinzel text-2xl sm:text-3xl font-black text-white">
                Agendamento Confirmado!
              </h1>
              <p className="text-zinc-400 text-xs sm:text-sm mt-1">
                Seu horário foi reservado com sucesso no sistema da {data.name}.
              </p>
            </div>

            {/* Digital Ticket / Voucher with Tear-Off Ticket Edge Styling */}
            <div className="bg-[#14161C] border border-zinc-700/80 rounded-sm overflow-hidden shadow-2xl relative">
              <div 
                className="py-3 px-6 border-b text-center text-xs font-bold uppercase tracking-widest text-black flex items-center justify-center gap-2"
                style={{ backgroundColor: themeConfig.accent }}
              >
                <Sparkles className="w-3.5 h-3.5 text-black" />
                <span>Comprovante de Reserva • #BC-8492</span>
              </div>

              <div className="p-5 sm:p-6 space-y-3.5 text-xs">
                <div className="flex justify-between items-center pb-2.5 border-b border-zinc-800">
                  <span className="text-zinc-400">Cliente:</span>
                  <span className="font-bold text-white text-sm">{clientName}</span>
                </div>

                <div className="flex justify-between items-center pb-2.5 border-b border-zinc-800">
                  <span className="text-zinc-400">Serviço:</span>
                  <span className="font-semibold text-white">{selectedService.name}</span>
                </div>

                <div className="flex justify-between items-center pb-2.5 border-b border-zinc-800">
                  <span className="text-zinc-400">Profissional:</span>
                  <span className="font-semibold text-white">{selectedBarber.name}</span>
                </div>

                <div className="flex justify-between items-center pb-2.5 border-b border-zinc-800">
                  <span className="text-zinc-400">Data & Horário:</span>
                  <span className="font-mono font-bold text-white" style={{ color: themeConfig.accent }}>
                    {getFormattedDate(selectedDate)} às {selectedTime}
                  </span>
                </div>

                <div className="flex justify-between items-center pb-2.5 border-b border-zinc-800">
                  <span className="text-zinc-400">Forma de Pagamento:</span>
                  <span className="font-semibold text-white">
                    {paymentMethod === 'local' && 'Pagar no Local'}
                    {paymentMethod === 'pix' && 'Pix Antecipado'}
                    {paymentMethod === 'card' && 'Cartão de Crédito Online'}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-1 text-sm font-bold">
                  <span className="text-white">Valor Total:</span>
                  <span className="font-mono text-base" style={{ color: themeConfig.accent }}>
                    R$ {selectedService.price},00
                  </span>
                </div>
              </div>

              {/* Pix Payment details if Pix was selected */}
              {paymentMethod === 'pix' && (
                <div className="bg-[#0D0F13] p-4 sm:p-5 border-t border-zinc-800 text-center space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-950/60 border border-teal-800/60 text-teal-400 text-[11px] font-semibold">
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Pague com Pix para Confirmar Imediatamente</span>
                  </div>

                  <div className="bg-white p-3 rounded-sm inline-block shadow-lg mx-auto">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent('https://barbeariamodelo.com.br/pix/' + selectedService.price)}`}
                      alt="QR Code Pix"
                      className="w-32 h-32 mx-auto"
                    />
                  </div>

                  <p className="text-[11px] text-zinc-400 max-w-xs mx-auto">
                    Abra o app do seu banco e escaneie o código acima, ou copie o código Pix abaixo:
                  </p>

                  <div className="flex items-center justify-center gap-2 max-w-sm mx-auto">
                    <button
                      onClick={handleCopyPix}
                      className="w-full py-2.5 px-4 rounded-sm bg-[#161820] hover:bg-[#1E222B] border border-zinc-700 text-xs font-semibold text-white flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                    >
                      {pixCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Código Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar Chave Pix</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons in Confirmation */}
            <div className="space-y-3 pt-2">
              <button
                onClick={openWhatsAppConfirmation}
                className="w-full py-3.5 px-6 rounded-sm text-xs font-bold uppercase tracking-wider text-white bg-[#25D366] hover:bg-[#20ba59] flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg active:scale-95 min-h-[48px]"
              >
                <WhatsAppIcon className="w-4 h-4 fill-white" />
                <span>Receber Comprovante no WhatsApp</span>
              </button>

              <button
                onClick={onNavigateHome}
                className="w-full py-3 px-6 rounded-sm text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-white bg-[#121419] hover:bg-[#161920] border border-zinc-800 transition-colors cursor-pointer min-h-[44px]"
              >
                Voltar para a Página Principal
              </button>
            </div>

          </div>
        )}

      </main>

      {/* MOBILE STICKY BOTTOM ACTION BAR (Thumb Zone & Guaranteed Vertical Affordance) */}
      {step <= 4 && (
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0A0B0E]/95 backdrop-blur-lg border-t border-zinc-800/90 px-4 py-3 shadow-[0_-10px_30px_rgba(0,0,0,0.85)]">
          <div className="flex items-center justify-between gap-3">
            {/* Back Button (if step > 1) */}
            {step > 1 && (
              <button
                onClick={handlePrevStep}
                className="p-3 rounded-sm border border-zinc-700/80 bg-[#14161C] text-zinc-300 hover:text-white transition-colors cursor-pointer active:scale-90 shrink-0"
                title="Voltar etapa"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}

            {/* Quick Context Summary */}
            <div className="flex-1 min-w-0 pr-1">
              <span className="text-[10px] text-zinc-400 uppercase tracking-wider block font-semibold truncate">
                {step === 1 && 'Serviço Selecionado'}
                {step === 2 && 'Barbeiro Escolhido'}
                {step === 3 && 'Horário'}
                {step === 4 && 'Total'}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-white truncate" style={{ color: themeConfig.accent }}>
                  {step === 1 && `R$ ${selectedService.price},00`}
                  {step === 2 && selectedBarber.name}
                  {step === 3 && `${selectedTime} (${calendarDays.find(d => d.dateStr === selectedDate)?.dayOfWeek || ''})`}
                  {step === 4 && `R$ ${selectedService.price},00`}
                </span>
                {step === 1 && (
                  <span className="text-[10px] text-zinc-400 font-mono">
                    • {selectedService.duration}
                  </span>
                )}
              </div>
            </div>

            {/* Advance / Confirm CTA */}
            <button
              onClick={handleNextStep}
              className="px-5 py-3 rounded-sm text-xs font-bold uppercase tracking-wider text-black flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-lg shrink-0 min-h-[46px]"
              style={{ backgroundColor: themeConfig.accent }}
            >
              {step === 4 ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-black" />
                  <span>Confirmar</span>
                </>
              ) : (
                <>
                  <span>Avançar</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Footer Minimalist */}
      <footer className="border-t border-zinc-900 bg-[#08090C] py-4 px-6 text-center text-xs text-zinc-500">
        <p>© {new Date().getFullYear()} {data.name} • Portal de Agendamento Online</p>
      </footer>
    </div>
  );
};
