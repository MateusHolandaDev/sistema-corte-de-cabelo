import React, { useState, useEffect } from 'react';
import { Scissors, Phone, MapPin, Clock, Menu, X, Calendar, Palette, LayoutDashboard } from 'lucide-react';
import { defaultBarbershopData } from '../data/barbershop-data';
import { themes, type ThemePalette } from '../types/theme';

interface NavbarProps {
  onOpenBooking: () => void;
  currentTheme: ThemePalette;
  onThemeChange: (theme: ThemePalette) => void;
  onNavigateAdmin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  onOpenBooking,
  currentTheme,
  onThemeChange,
  onNavigateAdmin
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const themeConfig = themes[currentTheme];
  const data = defaultBarbershopData;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Top bar with quick info (hidden on mobile) */}
      <div className="hidden lg:block bg-[#090A0D] border-b border-zinc-800 text-xs text-zinc-400 py-2">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5" style={{ color: themeConfig.accent }} />
              {data.address.street}, {data.address.city} - {data.address.state}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" style={{ color: themeConfig.accent }} />
              {data.hours[0].days}: {data.hours[0].time}
            </span>
          </div>
          
          <div className="flex items-center gap-5">
            {/* Live Palette Switcher for user customization */}
            <div className="flex items-center gap-1.5 bg-[#14161C] px-2.5 py-1 rounded-full border border-zinc-700">
              <Palette className="w-3 h-3 text-zinc-400" />
              <span className="text-[10px] text-zinc-400 uppercase font-semibold mr-1">Paleta:</span>
              {(['champagne', 'titanium', 'terracotta'] as ThemePalette[]).map((tKey) => (
                <button
                  key={tKey}
                  onClick={() => onThemeChange(tKey)}
                  className={`w-3.5 h-3.5 rounded-full transition-transform cursor-pointer ${
                    currentTheme === tKey ? 'scale-125 ring-1 ring-white' : 'opacity-60 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: themes[tKey].accent }}
                  title={`Tema ${themes[tKey].name}`}
                />
              ))}
            </div>

            <a 
              href={`tel:${data.phone}`} 
              className="flex items-center gap-1.5 text-zinc-300 hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5" style={{ color: themeConfig.accent }} />
              {data.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Main sticky navigation */}
      <header 
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled 
            ? 'bg-[#0E1013]/95 backdrop-blur-md shadow-2xl shadow-black/80 border-b border-zinc-800 py-3' 
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Brand Logo */}
          <a href="#" className="flex items-center gap-3 group">
            <div 
              className="w-10 h-10 rounded-sm p-[1px] shadow-lg transition-colors"
              style={{ background: `linear-gradient(135deg, ${themeConfig.accent}, #111)` }}
            >
              <div className="w-full h-full bg-[#0E1013] flex items-center justify-center">
                <Scissors 
                  className="w-5 h-5 transition-transform duration-300 group-hover:rotate-45" 
                  style={{ color: themeConfig.accent }} 
                />
              </div>
            </div>
            <div>
              <span className="font-cinzel text-xl md:text-2xl font-black tracking-[0.2em] text-white block leading-none">
                {data.name}
              </span>
              <span 
                className="text-[9px] uppercase tracking-[0.25em] font-medium block mt-1"
                style={{ color: themeConfig.accent }}
              >
                {data.tagline}
              </span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-wider text-zinc-300">
            <a href="#diferenciais" className="hover:text-white transition-colors">Diferenciais</a>
            <a href="#sobre" className="hover:text-white transition-colors">Sobre Nós</a>
            <a href="#servicos" className="hover:text-white transition-colors">Serviços & Preços</a>
            <a href="#localizacao" className="hover:text-white transition-colors">Localização</a>
          </nav>

          {/* CTA Action */}
          <div className="hidden sm:flex items-center gap-3">
            {onNavigateAdmin && (
              <button
                onClick={onNavigateAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider text-zinc-300 hover:text-amber-400 bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700/80 transition-all cursor-pointer"
                title="Acessar o Painel do Dono"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-amber-500" />
                <span>Painel</span>
              </button>
            )}
            <button
              onClick={onOpenBooking}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider text-black transition-all shadow-md active:scale-95 cursor-pointer hover:brightness-110"
              style={{ backgroundColor: themeConfig.accent }}
            >
              <Calendar className="w-4 h-4 text-black" />
              <span>Agendar Horário</span>
            </button>
          </div>

          {/* Mobile menu toggle */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="md:hidden text-zinc-300 hover:text-white p-2"
            aria-label="Abrir Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#121418] border-b border-zinc-800 px-6 py-6 shadow-2xl animate-in slide-in-from-top-4 duration-200">
            <nav className="flex flex-col gap-4 text-xs font-semibold uppercase tracking-wider text-zinc-300">
              <a 
                href="#diferenciais" 
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 border-b border-zinc-800 hover:text-white"
              >
                Diferenciais
              </a>
              <a 
                href="#sobre" 
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 border-b border-zinc-800 hover:text-white"
              >
                Sobre Nós
              </a>
              <a 
                href="#servicos" 
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 border-b border-zinc-800 hover:text-white"
              >
                Serviços & Preços
              </a>
              <a 
                href="#localizacao" 
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 border-b border-zinc-800 hover:text-white"
              >
                Localização
              </a>

              {onNavigateAdmin && (
                <button 
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateAdmin();
                  }}
                  className="py-2.5 border-b border-zinc-800 text-amber-400 hover:text-amber-300 flex items-center gap-2 cursor-pointer text-left font-semibold"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Painel do Dono</span>
                </button>
              )}

              {/* Mobile Palette Switcher */}
              <div className="py-2 flex items-center justify-between border-b border-zinc-800">
                <span className="text-[11px] text-zinc-400">Trocar Paleta:</span>
                <div className="flex gap-2">
                  {(['champagne', 'titanium', 'terracotta'] as ThemePalette[]).map((tKey) => (
                    <button
                      key={tKey}
                      onClick={() => onThemeChange(tKey)}
                      className={`w-5 h-5 rounded-full ${currentTheme === tKey ? 'ring-2 ring-white' : 'opacity-60'}`}
                      style={{ backgroundColor: themes[tKey].accent }}
                    />
                  ))}
                </div>
              </div>
              
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBooking();
                }}
                className="mt-3 w-full py-3 rounded-sm text-xs font-bold uppercase tracking-wider text-black flex items-center justify-center gap-2"
                style={{ backgroundColor: themeConfig.accent }}
              >
                <Calendar className="w-4 h-4" />
                Agendar Agora
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
};
