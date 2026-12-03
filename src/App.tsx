import { useState, useEffect } from 'react';
import { BarbershopProvider, useBarbershop } from './context/BarbershopContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Features } from './components/Features';
import { AboutCompact } from './components/AboutCompact';
import { ServicesPricing } from './components/ServicesPricing';
import { BookingSection } from './components/BookingSection';
import { Gallery } from './components/Gallery';
import { GoogleRatingBadge } from './components/GoogleRatingBadge';
import { LocationHours } from './components/LocationHours';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { NotFound } from './components/NotFound';
import { BookingPage } from './components/BookingPortal/BookingPage';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { AdminLogin } from './components/Admin/AdminLogin';
import { themes } from './types/theme';

function AppContent() {
  const { currentTheme, setTheme } = useBarbershop();
  const [currentView, setCurrentView] = useState<'home' | 'booking' | 'admin' | '404'>('home');
  const [selectedService, setSelectedService] = useState<string>('');
  
  // Barbershop Owner Authentication State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem('barbershop_owner_auth') === 'true' || 
             sessionStorage.getItem('barbershop_owner_auth') === 'true';
    } catch {
      return false;
    }
  });

  const handleAdminLogout = () => {
    try {
      localStorage.removeItem('barbershop_owner_auth');
      sessionStorage.removeItem('barbershop_owner_auth');
    } catch (e) {
      console.error(e);
    }
    setIsAdminAuthenticated(false);
  };

  const activeThemeConfig = themes[currentTheme];

  // Detect URL path on initial load and handle browser back/forward buttons
  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      if (path === '/agendar') {
        setCurrentView('booking');
      } else if (path === '/admin' || path === '/painel') {
        setCurrentView('admin');
      } else if (path === '/404') {
        setCurrentView('404');
      } else {
        setCurrentView('home');
      }
    };

    handleLocationChange();
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const navigateTo = (view: 'home' | 'booking' | 'admin' | '404') => {
    setCurrentView(view);
    if (view === 'booking') {
      window.history.pushState({}, '', '/agendar');
    } else if (view === 'admin') {
      window.history.pushState({}, '', '/admin');
    } else if (view === '404') {
      window.history.pushState({}, '', '/404');
    } else {
      window.history.pushState({}, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickBookingClick = (serviceName?: string) => {
    if (serviceName) {
      setSelectedService(serviceName);
    }
    navigateTo('booking');
  };

  // View 1: Barbershop Owner / Admin Management Dashboard (/admin)
  if (currentView === 'admin') {
    if (!isAdminAuthenticated) {
      return (
        <AdminLogin
          onLoginSuccess={() => setIsAdminAuthenticated(true)}
          onNavigateHome={() => navigateTo('home')}
        />
      );
    }

    return (
      <AdminDashboard
        onNavigateHome={() => navigateTo('home')}
        onNavigateBooking={() => navigateTo('booking')}
        onLogout={handleAdminLogout}
      />
    );
  }

  // View 2: Standalone Online Booking Page (/agendar)
  if (currentView === 'booking') {
    return (
      <BookingPage
        currentTheme={currentTheme}
        onThemeChange={setTheme}
        onNavigateHome={() => navigateTo('home')}
      />
    );
  }

  // View 3: Custom 404 Page (/404)
  if (currentView === '404') {
    return (
      <NotFound
        currentTheme={currentTheme}
        onThemeChange={setTheme}
        onNavigateHome={() => navigateTo('home')}
      />
    );
  }

  // View 4: Standard Universal Landing Page (/)
  return (
    <div 
      className="min-h-screen text-[#EDEDED] font-sans antialiased transition-colors duration-300"
      style={{ backgroundColor: activeThemeConfig.bgMain }}
    >
      {/* Top Navbar with Theme Switcher, Quick Info & Admin Link */}
      <Navbar 
        onOpenBooking={() => navigateTo('booking')}
        currentTheme={currentTheme}
        onThemeChange={setTheme}
        onNavigateAdmin={() => navigateTo('admin')}
      />

      {/* Hero Section with Google Maps rating tag */}
      <Hero 
        onOpenBooking={() => navigateTo('booking')} 
        accentColor={activeThemeConfig.accent}
      />

      {/* Diferenciais essenciais */}
      <Features 
        accentColor={activeThemeConfig.accent}
      />

      {/* Sobre Nós Compacto & Estratégico (Âncora #sobre) */}
      <AboutCompact 
        accentColor={activeThemeConfig.accent}
      />

      {/* Seletor Inteligente de Serviços (Abre a página dedicada com o serviço pré-selecionado) */}
      <ServicesPricing 
        onSelectService={(service) => handleQuickBookingClick(service)} 
        accentColor={activeThemeConfig.accent}
      />

      {/* Agendamento Rápido com WhatsApp Oficial na Página */}
      <BookingSection 
        preselectedService={selectedService} 
        accentColor={activeThemeConfig.accent}
      />

      {/* Portfólio Limpo de Trabalhos */}
      <Gallery 
        accentColor={activeThemeConfig.accent}
      />

      {/* Selo Autêntico do Google Reviews */}
      <GoogleRatingBadge 
        accentColor={activeThemeConfig.accent}
      />

      {/* Localização & Horários com Mapa Dark */}
      <LocationHours 
        accentColor={activeThemeConfig.accent}
      />

      {/* Rodapé Limpo com Links para Agendamento, 404 e Painel do Dono */}
      <Footer 
        onNavigate404={() => navigateTo('404')} 
        onNavigateAdmin={() => navigateTo('admin')}
      />

      {/* Botão Flutuante com Ícone Oficial do WhatsApp */}
      <FloatingWhatsApp />
    </div>
  );
}

export function App() {
  return (
    <BarbershopProvider>
      <AppContent />
    </BarbershopProvider>
  );
}

export default App;
