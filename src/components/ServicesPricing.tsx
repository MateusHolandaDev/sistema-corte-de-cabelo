import React, { useState } from 'react';
import { Scissors, Clock, ArrowRight, Layers } from 'lucide-react';
import { useBarbershop } from '../context/BarbershopContext';

interface ServicesPricingProps {
  onSelectService: (serviceName: string) => void;
  accentColor?: string;
}

export const ServicesPricing: React.FC<ServicesPricingProps> = ({ 
  onSelectService, 
  accentColor = '#C8A97E' 
}) => {
  const { config } = useBarbershop();
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'cabelo' | 'barba' | 'combo' | 'acabamento'>('all');
  
  const allServices = config.services;

  const servicesInCategory = selectedCategory === 'all'
    ? allServices
    : allServices.filter(s => s.category === selectedCategory);

  const [selectedServiceId, setSelectedServiceId] = useState<string>(allServices[0]?.id || '');

  const currentService = allServices.find(s => s.id === selectedServiceId) || servicesInCategory[0] || allServices[0];

  const popularServices = allServices.filter(s => s.popular).slice(0, 3);

  const handleCategoryChange = (cat: typeof selectedCategory) => {
    setSelectedCategory(cat);
    const firstInCat = cat === 'all' 
      ? allServices[0] 
      : allServices.find(s => s.category === cat) || allServices[0];
    if (firstInCat) {
      setSelectedServiceId(firstInCat.id);
    }
  };

  return (
    <section id="servicos" className="py-20 bg-[#121418] relative border-t border-zinc-800/80">
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto mb-10">
          <span 
            className="text-xs font-semibold uppercase tracking-[0.2em] block mb-2"
            style={{ color: accentColor }}
          >
            Tabela de Serviços
          </span>
          <h2 className="font-cinzel text-3xl sm:text-4xl font-black text-white uppercase tracking-wider">
            Serviços & Preços
          </h2>
          <p className="text-zinc-400 text-sm mt-2">
            Consulte nossos serviços e valores de forma rápida. Selecione uma opção para agendar seu horário.
          </p>
        </div>

        {/* Top 3 Quick Picks (Mais Pedidos com Netflix Peek no Celular) */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold block">
              ⚡ Mais Pedidos na Barbearia:
            </span>
            <span className="md:hidden text-[10px] text-zinc-500 flex items-center gap-1">
              Deslize para o lado →
            </span>
          </div>

          <div className="relative">
            {/* Horizontal scroll on mobile with 25% cut-off peek, grid on desktop */}
            <div className="flex md:grid md:grid-cols-3 gap-3.5 overflow-x-auto pb-3 snap-x snap-mandatory scrollbar-none -mx-6 px-6 md:mx-0 md:px-0">
              {popularServices.map((pop) => (
                <div
                  key={pop.id}
                  onClick={() => {
                    setSelectedServiceId(pop.id);
                    onSelectService(pop.name);
                  }}
                  className={`w-[78vw] max-w-[290px] md:w-auto shrink-0 snap-center p-4 rounded-sm border transition-all cursor-pointer flex flex-col justify-between active:scale-[0.98] ${
                    selectedServiceId === pop.id 
                      ? 'bg-[#1A1E24] shadow-lg ring-1' 
                      : 'bg-[#15181E] hover:bg-[#1A1E24] border-zinc-800'
                  }`}
                  style={{
                    borderColor: selectedServiceId === pop.id ? accentColor : undefined,
                    boxShadow: selectedServiceId === pop.id ? `0 0 0 1px ${accentColor}` : undefined
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span 
                        className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-xs bg-zinc-800"
                        style={{ color: accentColor }}
                      >
                        {pop.category}
                      </span>
                      <span className="text-xs text-zinc-400 flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" />
                        {pop.duration}
                      </span>
                    </div>
                    <h3 className="font-cinzel text-sm font-bold text-white mb-2">
                      {pop.name}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-zinc-800 mt-2">
                    <div>
                      <span className="text-[10px] text-zinc-500 uppercase block">Valor</span>
                      <span className="text-sm font-bold text-white font-mono">
                        R$ {pop.price},00
                      </span>
                    </div>
                    <button 
                      className="text-xs font-semibold flex items-center gap-1 transition-transform"
                      style={{ color: accentColor }}
                    >
                      Agendar
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Selector Card - Solves extensive list problem */}
        <div className="bg-[#161920] border border-zinc-800 rounded-sm p-6 sm:p-8 card-glow">
          
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-zinc-800">
            <Layers className="w-4 h-4" style={{ color: accentColor }} />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Consultar Todos os Serviços
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Controls: Category Pills & Select Dropdown */}
            <div className="lg:col-span-5 space-y-5">
              
              {/* Category selector */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                  1. Categoria
                </label>
                <div className="flex sm:grid sm:grid-cols-5 gap-1.5 overflow-x-auto pb-2 scrollbar-none snap-x -mx-2 px-2 sm:mx-0 sm:px-0">
                  {[
                    { id: 'all', label: 'Todos' },
                    { id: 'cabelo', label: 'Cabelo' },
                    { id: 'barba', label: 'Barba' },
                    { id: 'combo', label: 'Combos' },
                    { id: 'acabamento', label: 'Acabamento' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategoryChange(cat.id as any)}
                      className={`py-2 px-3 sm:px-1 shrink-0 snap-start text-center rounded-xs text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                        selectedCategory === cat.id
                          ? 'text-black font-bold shadow-sm'
                          : 'bg-[#1C2028] text-zinc-400 hover:text-white border border-zinc-800'
                      }`}
                      style={{
                        backgroundColor: selectedCategory === cat.id ? accentColor : undefined
                      }}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Service Select Dropdown */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                  2. Selecione o Serviço
                </label>
                <div className="relative">
                  <select
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="w-full py-3.5 px-4 bg-[#0F1115] border border-zinc-700 focus:outline-none rounded-sm text-sm text-white transition-colors cursor-pointer appearance-none"
                    style={{ borderColor: 'rgba(255,255,255,0.15)' }}
                  >
                    {servicesInCategory.map((s) => (
                      <option key={s.id} value={s.id} className="bg-[#161920] text-white">
                        {s.name} — R$ {s.price},00
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400 text-xs">
                    ▼
                  </div>
                </div>
              </div>

            </div>

            {/* Right: Focused Detail Card */}
            <div className="lg:col-span-7 bg-[#101216] border border-zinc-800 rounded-sm p-6 relative">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <span 
                  className="text-[11px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-xs bg-[#1C2028] inline-block w-fit"
                  style={{ color: accentColor }}
                >
                  {currentService.category.toUpperCase()}
                </span>
                <span className="text-xs text-zinc-400 flex items-center gap-1.5 font-mono">
                  <Clock className="w-3.5 h-3.5" style={{ color: accentColor }} />
                  Tempo estimado: <strong className="text-white">{currentService.duration}</strong>
                </span>
              </div>

              <h3 className="font-cinzel text-xl sm:text-2xl font-bold text-white mb-2">
                {currentService.name}
              </h3>

              <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-6">
                {currentService.description}
              </p>

              {/* Price card */}
              <div className="p-4 rounded-sm bg-[#161920] border border-zinc-800/80 mb-6 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-zinc-400 block">
                    Valor do Serviço
                  </span>
                  <span className="text-2xl font-mono font-black text-white" style={{ color: accentColor }}>
                    R$ {currentService.price},00
                  </span>
                </div>
                <span className="text-xs text-zinc-400">
                  Pagamento na barbearia (Pix, Cartão ou Dinheiro)
                </span>
              </div>

              {/* Action Button */}
              <button
                onClick={() => onSelectService(currentService.name)}
                className="w-full py-3.5 rounded-sm text-xs font-bold uppercase tracking-wider text-black flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer shadow-md"
                style={{ backgroundColor: accentColor }}
              >
                <Scissors className="w-4 h-4" />
                <span>Agendar Este Serviço</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
