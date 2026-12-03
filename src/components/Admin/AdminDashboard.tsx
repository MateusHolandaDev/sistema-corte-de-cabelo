import React, { useState } from 'react';
import { 
  LayoutDashboard, Calendar, Scissors, Users, Smartphone, 
  Settings, DollarSign, XCircle, Plus, Trash2, 
  ExternalLink, Check, Eye, Edit3, 
  Sun, Moon, LogOut, ShieldCheck, Search, 
  ChevronDown, CheckCheck, Menu, X
} from 'lucide-react';
import { useBarbershop, type BookingRecord } from '../../context/BarbershopContext';
import { themes, type ThemePalette } from '../../types/theme';
import { WhatsAppIcon } from '../icons/WhatsAppIcon';
import { InteractiveAnalyticsChart } from './InteractiveAnalyticsChart';
import { VisualCalendarSchedule } from './VisualCalendarSchedule';

interface AdminDashboardProps {
  onNavigateHome: () => void;
  onNavigateBooking: () => void;
  onLogout?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigateHome,
  onNavigateBooking,
  onLogout
}) => {
  const { 
    config, 
    barbers, 
    bookings, 
    currentTheme, 
    setTheme, 
    updateConfig,
    addService,
    updateService,
    deleteService,
    addBarber,
    updateBarber,
    deleteBarber,
    addBooking,
    updateBookingStatus
  } = useBarbershop();

  const [activeTab, setActiveTab] = useState<'overview' | 'services' | 'barbers' | 'settings' | 'clients'>('overview');
  const [copiedLink, setCopiedLink] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Prevent background scrolling when mobile sidebar drawer is open
  React.useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen]);

  // Accessibility: Day (Light) Mode vs Night (Dark) Mode
  // Default to 'light' to match the user's reference image aesthetic!
  const [colorMode, setColorMode] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('barbershop_admin_color_mode');
      return (saved === 'dark' || saved === 'light') ? saved : 'light';
    } catch {
      return 'light';
    }
  });

  const toggleColorMode = () => {
    const next = colorMode === 'dark' ? 'light' : 'dark';
    setColorMode(next);
    try {
      localStorage.setItem('barbershop_admin_color_mode', next);
    } catch (e) {
      console.error(e);
    }
  };

  const isLight = colorMode === 'light';

  // Owner Access Credentials State
  const [ownerCreds, setOwnerCreds] = useState(() => {
    try {
      const saved = localStorage.getItem('barbershop_owner_credentials');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return { email: 'dono@imperium.com', password: '123456' };
  });
  const [saveCredsSuccess, setSaveCredsSuccess] = useState(false);

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('barbershop_owner_credentials', JSON.stringify(ownerCreds));
    setSaveCredsSuccess(true);
    setTimeout(() => setSaveCredsSuccess(false), 2500);
  };

  // Toggle between Google Calendar visual grid and Classic tabular view
  const [scheduleViewType, setScheduleViewType] = useState<'calendar' | 'table'>('calendar');

  // Modal State for Booking Details Popover/Modal (Complete information view)
  const [selectedBookingForDetails, setSelectedBookingForDetails] = useState<BookingRecord | null>(null);

  // Calculations for today
  const todayStr = new Date().toISOString().split('T')[0];

  // Modal State for Manual Walk-in Booking
  const [showAddBookingModal, setShowAddBookingModal] = useState(false);
  const [manualBookingData, setManualBookingData] = useState({
    clientName: '',
    clientPhone: '',
    serviceId: config.services[0]?.id || '',
    barberId: barbers.find(b => b.id !== 'any')?.id || barbers[0]?.id || '',
    time: '15:00',
    date: todayStr,
    paymentMethod: 'local' as const
  });

  const handleOpenQuickBooking = (barberId?: string, time?: string, date?: string) => {
    setManualBookingData({
      clientName: '',
      clientPhone: '',
      serviceId: config.services[0]?.id || '',
      barberId: barberId || barbers.find(b => b.id !== 'any')?.id || barbers[0]?.id || '',
      time: time || '15:00',
      date: date || todayStr,
      paymentMethod: 'local'
    });
    setShowAddBookingModal(true);
  };

  // Modal State for New Service
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);
  const [newServiceData, setNewServiceData] = useState({
    name: '',
    category: 'cabelo' as const,
    duration: '40 min',
    description: '',
    price: 50,
    popular: false
  });

  // Modal State for New Barber
  const [showAddBarberModal, setShowAddBarberModal] = useState(false);
  const [newBarberData, setNewBarberData] = useState({
    name: '',
    role: 'Barbeiro Profissional',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    badge: 'Novo Profissional',
    active: true
  });

  // Calculations for today
  const todayBookings = bookings.filter(b => b.date === todayStr);
  const confirmedToday = todayBookings.filter(b => b.status === 'confirmed');
  const completedToday = todayBookings.filter(b => b.status === 'completed');
  const totalRevenueToday = todayBookings
    .filter(b => b.status !== 'cancelled')
    .reduce((acc, b) => acc + b.servicePrice, 0);

  // Copy booking portal link
  const handleCopyBookingLink = () => {
    const bookingUrl = `${window.location.origin}/agendar`;
    navigator.clipboard.writeText(bookingUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Open WhatsApp with client
  const handleOpenClientWhatsApp = (booking: BookingRecord) => {
    const cleanPhone = booking.clientPhone.replace(/\D/g, '');
    const message = `Olá, ${booking.clientName}! Tudo bem? Aqui é da *${config.name}*. Confirmamos seu horário hoje às *${booking.time}* para *${booking.serviceName}* com o barbeiro *${booking.barberName}*. Te esperamos!`;
    window.open(`https://wa.me/55${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  // Submit manual walk-in booking
  const handleCreateManualBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualBookingData.clientName) return;

    const selectedServ = config.services.find(s => s.id === manualBookingData.serviceId) || config.services[0];
    const selectedBarb = barbers.find(b => b.id === manualBookingData.barberId) || barbers[0];

    addBooking({
      clientName: manualBookingData.clientName,
      clientPhone: manualBookingData.clientPhone || '(11) 99999-9999',
      serviceId: selectedServ.id,
      serviceName: selectedServ.name,
      servicePrice: selectedServ.price,
      serviceDuration: selectedServ.duration,
      barberId: selectedBarb.id,
      barberName: selectedBarb.name,
      date: manualBookingData.date || todayStr,
      time: manualBookingData.time,
      paymentMethod: manualBookingData.paymentMethod
    });

    setShowAddBookingModal(false);
    setManualBookingData({
      clientName: '',
      clientPhone: '',
      serviceId: config.services[0]?.id || '',
      barberId: barbers.find(b => b.id !== 'any')?.id || barbers[0]?.id || '',
      time: '15:00',
      date: todayStr,
      paymentMethod: 'local'
    });
  };

  // Submit new service
  const handleCreateService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceData.name) return;

    addService(newServiceData);
    setShowAddServiceModal(false);
    setNewServiceData({
      name: '',
      category: 'cabelo',
      duration: '40 min',
      description: '',
      price: 50,
      popular: false
    });
  };

  // Submit new barber
  const handleCreateBarber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBarberData.name) return;

    addBarber(newBarberData);
    setShowAddBarberModal(false);
    setNewBarberData({
      name: '',
      role: 'Barbeiro Profissional',
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      badge: 'Novo Profissional',
      active: true
    });
  };

  // Filtered bookings based on search
  const displayedBookings = todayBookings.filter(b => 
    b.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.barberName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Reusable Sidebar Navigation content (shared between desktop and mobile drawer)
  const renderSidebarNav = (isMobile: boolean) => (
    <>
      {/* Navigation Links Group */}
      <div className="p-4 space-y-6 overflow-y-auto flex-1">
        {/* Group 1: MAIN NAVIGATION */}
        <div className="space-y-1">
          <span className={`text-[10px] font-bold uppercase tracking-wider px-3 ${isLight ? 'text-slate-400' : 'text-zinc-500'}`}>
            Navegação Principal
          </span>
          
          {[
            { id: 'overview', label: 'Visão Geral & Agenda', icon: LayoutDashboard },
            { id: 'clients', label: 'Clientes (CRM)', icon: Users },
            { id: 'services', label: 'Serviços & Preços', icon: Scissors },
            { id: 'barbers', label: 'Equipe de Barbeiros', icon: UserCheckIcon },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  if (isMobile) setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-tight transition-all cursor-pointer ${
                  isActive
                    ? isLight
                      ? 'bg-[#EEF2F6] text-slate-900 shadow-xs'
                      : 'bg-white/10 text-white border border-white/10'
                    : isLight
                      ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-teal-600' : 'text-zinc-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Group 2: FERRAMENTAS DO NEGÓCIO */}
        <div className="space-y-1">
          <span className={`text-[10px] font-bold uppercase tracking-wider px-3 ${isLight ? 'text-slate-400' : 'text-zinc-500'}`}>
            Ferramentas do Negócio
          </span>

          <button
            onClick={() => {
              setActiveTab('settings');
              if (isMobile) setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-tight transition-all cursor-pointer ${
              activeTab === 'settings'
                ? isLight ? 'bg-[#EEF2F6] text-slate-900 shadow-xs' : 'bg-white/10 text-white border border-white/10'
                : isLight ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-50' : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
            }`}
          >
            <Settings className={`w-4 h-4 ${activeTab === 'settings' ? 'text-teal-600' : 'text-zinc-400'}`} />
            <span>Configurações da Loja</span>
          </button>

          <button
            onClick={() => {
              if (isMobile) setSidebarOpen(false);
              onNavigateHome();
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-tight transition-all cursor-pointer ${
              isLight ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-50' : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
            }`}
            title="Abrir o site público da sua barbearia"
          >
            <Eye className="w-4 h-4 text-zinc-400" />
            <span>Visualizar Meu Site</span>
          </button>

          <button
            onClick={() => {
              if (isMobile) setSidebarOpen(false);
              onNavigateBooking();
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-tight transition-all cursor-pointer ${
              isLight ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-50' : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
            }`}
          >
            <ExternalLink className="w-4 h-4 text-zinc-400" />
            <span>Portal de Agendamento</span>
          </button>
        </div>
      </div>

      {/* User Profile Pill at Bottom of Sidebar */}
      <div className={`p-4 border-t ${isLight ? 'border-slate-100' : 'border-zinc-800/60'}`}>
        <div className={`flex items-center justify-between p-2 rounded-xl border ${
          isLight ? 'bg-slate-50/70 border-slate-200/80' : 'bg-white/5 border-zinc-800'
        }`}>
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-xs shrink-0">
              {config.name.charAt(0)}
            </div>
            <div className="truncate text-left">
              <span className={`text-xs font-bold block truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {ownerCreds.email.split('@')[0]}
              </span>
              <span className="text-[10px] text-zinc-500 block truncate">
                {ownerCreds.email}
              </span>
            </div>
          </div>

          {onLogout && (
            <button
              onClick={() => {
                if (isMobile) setSidebarOpen(false);
                onLogout();
              }}
              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
              title="Encerrar Sessão"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </>
  );

  return (
    <div 
      className={`admin-scope min-h-screen w-full font-sans antialiased flex flex-col md:flex-row transition-colors duration-300 ${
        isLight ? 'bg-white text-slate-800' : 'bg-[#090D16] text-[#EDEDED]'
      }`}
    >
      {/* ======================================================== */}
      {/* 1. DESKTOP PERMANENT SIDEBAR (Hidden on mobile)          */}
      {/* ======================================================== */}
      <aside 
        className={`hidden md:flex md:w-64 shrink-0 flex-col justify-between border-r sticky top-0 h-screen transition-colors duration-300 z-30 ${
          isLight ? 'bg-white border-slate-200/80' : 'bg-[#0A0E18] border-zinc-800/80'
        }`}
      >
        <div>
          {/* Top Logo / Brand Lockup */}
          <div className={`p-5 flex items-center justify-between border-b ${isLight ? 'border-slate-100' : 'border-zinc-800/60'}`}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600">
                <Scissors className="w-4 h-4" />
              </div>
              <div>
                <span className={`font-bold text-sm tracking-tight block ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {config.name}
                </span>
                <span className="text-[10px] text-teal-600 font-semibold uppercase tracking-wider block">
                  Gestão Barbearia
                </span>
              </div>
            </div>
          </div>
        </div>

        {renderSidebarNav(false)}
      </aside>

      {/* ======================================================== */}
      {/* 2. MOBILE TOP HEADER (Sticky Bar with Hamburger)         */}
      {/* ======================================================== */}
      <div className={`md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b backdrop-blur-md transition-colors ${
        isLight ? 'bg-white/95 border-slate-200/90' : 'bg-[#0A0E18]/95 border-zinc-800/80'
      }`}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600">
            <Scissors className="w-4 h-4" />
          </div>
          <div>
            <span className={`font-bold text-sm tracking-tight block ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {config.name}
            </span>
            <span className="text-[10px] text-teal-600 font-semibold uppercase tracking-wider block">
              Gestão Barbearia
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Day/Night Mode Toggle */}
          <button
            onClick={toggleColorMode}
            className={`p-2 rounded-xl border text-xs cursor-pointer transition-colors ${
              isLight 
                ? 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200' 
                : 'bg-zinc-800/80 text-amber-400 border-zinc-700 hover:bg-zinc-800'
            }`}
            title="Alternar Tema Claro/Escuro"
          >
            {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {/* Hamburger Menu Button - opens Drawer from the Left */}
          <button 
            onClick={() => setSidebarOpen(true)}
            className={`p-2 rounded-xl border cursor-pointer transition-all active:scale-95 ${
              isLight 
                ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100' 
                : 'bg-zinc-900 border-zinc-700 text-zinc-300 hover:bg-zinc-800'
            }`}
            aria-label="Abrir Menu Lateral"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. MOBILE DRAWER: BACKDROP OVERLAY                       */}
      {/* ======================================================== */}
      <div 
        onClick={() => setSidebarOpen(false)}
        className={`md:hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300 ease-in-out ${
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* ======================================================== */}
      {/* 4. MOBILE DRAWER: SLIDES OUT FROM THE LEFT               */}
      {/* ======================================================== */}
      <div 
        className={`md:hidden fixed inset-y-0 left-0 z-50 w-[290px] max-w-[85vw] h-full flex flex-col justify-between shadow-2xl transition-transform duration-300 ease-out border-r ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${
          isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#0A0E18] border-zinc-800 text-[#EDEDED]'
        }`}
      >
        {/* Drawer Header: Brand + Close [X] Button */}
        <div className={`p-4 flex items-center justify-between border-b ${
          isLight ? 'border-slate-100' : 'border-zinc-800/80'
        }`}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600">
              <Scissors className="w-4 h-4" />
            </div>
            <div>
              <span className={`font-bold text-sm tracking-tight block ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {config.name}
              </span>
              <span className="text-[10px] text-teal-600 font-semibold uppercase tracking-wider block">
                Gestão Barbearia
              </span>
            </div>
          </div>

          {/* Close Button [X] */}
          <button 
            onClick={() => setSidebarOpen(false)}
            className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
              isLight ? 'border-slate-200 text-slate-500 hover:bg-slate-100' : 'border-zinc-700 text-zinc-400 hover:bg-zinc-800'
            }`}
            aria-label="Fechar Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Navigation & User Pill */}
        {renderSidebarNav(true)}
      </div>

        {/* ======================================================== */}
        {/* RIGHT MAIN CONTENT AREA                                  */}
        {/* ======================================================== */}
        <div className={`flex-1 flex flex-col min-w-0 w-full min-h-screen ${isLight ? 'bg-white' : 'bg-[#0B0F1A]'}`}>
          
          {/* Top Bar: Breadcrumb + Search + Quick Controls (Matches reference header) */}
          <header className={`px-6 py-4 border-b flex flex-wrap items-center justify-between gap-4 ${
            isLight ? 'bg-white border-slate-100' : 'bg-[#0E1322] border-zinc-800/80'
          }`}>
            {/* Breadcrumb Navigation */}
            <div className="flex items-center gap-2 text-xs">
              <span className={isLight ? 'text-slate-400' : 'text-zinc-500'}>Painel</span>
              <span className={isLight ? 'text-slate-300' : 'text-zinc-600'}>/</span>
              <span className={`font-semibold capitalize ${isLight ? 'text-slate-800' : 'text-white'}`}>
                {activeTab === 'overview' && 'Visão Geral'}
                {activeTab === 'clients' && 'Clientes'}
                {activeTab === 'services' && 'Serviços'}
                {activeTab === 'barbers' && 'Equipe'}
                {activeTab === 'settings' && 'Configurações'}
              </span>
            </div>

            {/* Global Search Bar (Matches Search with ⌘F in reference) */}
            <div className="relative flex-1 max-w-sm hidden sm:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar agendamento, cliente, serviço..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-9 pr-12 py-1.5 text-xs rounded-xl border focus:outline-none transition-colors ${
                  isLight 
                    ? 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400 focus:bg-white focus:border-teal-500' 
                    : 'bg-[#141A2D] border-zinc-700/80 text-white placeholder-zinc-500 focus:border-teal-500'
                }`}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-mono">
                ⌘K
              </span>
            </div>

            {/* Right Header Actions */}
            <div className="flex items-center gap-2.5">
              {/* Day / Night Mode Toggle (Clean pill button) */}
              <button
                onClick={toggleColorMode}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer border ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200 shadow-xs'
                    : 'bg-[#161D2F] hover:bg-[#1D263D] text-amber-400 border-zinc-700/80'
                }`}
                title={isLight ? "Alternar para Modo Noturno" : "Alternar para Modo Diurno"}
              >
                {isLight ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span className="text-[11px] font-bold text-slate-800">Modo Dia</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-blue-300 fill-blue-300/40" />
                    <span className="text-[11px] font-medium text-zinc-300">Modo Noite</span>
                  </>
                )}
              </button>

              {/* + Novo Agendamento (Balcão) Button (Matches Teal/Cyan 'Export' button in reference) */}
              <button
                onClick={() => setShowAddBookingModal(true)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-teal-600 hover:bg-teal-500 transition-all cursor-pointer shadow-sm flex items-center gap-1.5 active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Novo Agendamento</span>
              </button>
            </div>
          </header>

          {/* Main Body Content */}
          <main className="px-6 lg:px-8 py-6 space-y-6 w-full">

            {/* ======================================================== */}
            {/* TAB 1: VISÃO GERAL (Matches the Exact Reference Layout)  */}
            {/* ======================================================== */}
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                
                {/* Section Header: 'Your Store at a Glance' */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className={`text-xl sm:text-2xl font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      Visão Geral da Barbearia
                    </h1>
                    <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-zinc-400'} mt-0.5`}>
                      Acompanhamento em tempo real de faturamento, pedidos e clientes hoje.
                    </p>
                  </div>

                  {/* Share Link Button */}
                  <button
                    onClick={handleCopyBookingLink}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      isLight 
                        ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-xs' 
                        : 'bg-[#151D2F] hover:bg-[#1C253B] text-zinc-300 border-zinc-700'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5 text-teal-600" />
                    <span>{copiedLink ? 'Link Copiado!' : 'Copiar Link da Bio'}</span>
                  </button>
                </div>

                {/* KPI Cards Row (Matches the 3 pastel tinted cards in reference image!) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Card 1: Revenue Today (Soft Blue Tint) */}
                  <div className={`p-5 rounded-2xl border transition-all relative overflow-hidden ${
                    isLight 
                      ? 'bg-gradient-to-br from-sky-50/90 via-blue-50/40 to-white border-blue-100 shadow-xs' 
                      : 'bg-gradient-to-br from-blue-950/40 via-[#111726] to-[#0E1322] border-blue-900/40'
                  }`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-xs font-semibold ${isLight ? 'text-slate-600' : 'text-blue-300'}`}>
                        Faturamento Previsto Hoje
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 border border-blue-500/20 flex items-center justify-center">
                        <DollarSign className="w-4 h-4" />
                      </div>
                    </div>
                    <div className={`text-3xl font-extrabold font-mono tracking-tight mb-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      R$ {totalRevenueToday},00
                    </div>
                    <div className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                      <span>+14,20% vs ontem</span>
                    </div>
                  </div>

                  {/* Card 2: Orders Complete (Soft Mint / Teal Tint) */}
                  <div className={`p-5 rounded-2xl border transition-all relative overflow-hidden ${
                    isLight 
                      ? 'bg-gradient-to-br from-teal-50/90 via-emerald-50/40 to-white border-teal-100 shadow-xs' 
                      : 'bg-gradient-to-br from-teal-950/40 via-[#111726] to-[#0E1322] border-teal-900/40'
                  }`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-xs font-semibold ${isLight ? 'text-slate-600' : 'text-teal-300'}`}>
                        Atendimentos de Hoje
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-600 border border-teal-500/20 flex items-center justify-center">
                        <Calendar className="w-4 h-4" />
                      </div>
                    </div>
                    <div className={`text-3xl font-extrabold font-mono tracking-tight mb-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {todayBookings.length}
                    </div>
                    <div className="text-xs text-teal-600 font-semibold flex items-center gap-1">
                      <span>{completedToday.length} concluídos • {confirmedToday.length} pendentes</span>
                    </div>
                  </div>

                  {/* Card 3: Returning Customer (Soft Lavender / Indigo Tint) */}
                  <div className={`p-5 rounded-2xl border transition-all relative overflow-hidden ${
                    isLight 
                      ? 'bg-gradient-to-br from-indigo-50/90 via-violet-50/40 to-white border-indigo-100 shadow-xs' 
                      : 'bg-gradient-to-br from-indigo-950/40 via-[#111726] to-[#0E1322] border-indigo-900/40'
                  }`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-xs font-semibold ${isLight ? 'text-slate-600' : 'text-indigo-300'}`}>
                        Clientes na Base
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 flex items-center justify-center">
                        <Users className="w-4 h-4" />
                      </div>
                    </div>
                    <div className={`text-3xl font-extrabold font-mono tracking-tight mb-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {Array.from(new Set(bookings.map(b => b.clientPhone))).length}
                    </div>
                    <div className="text-xs text-indigo-600 font-semibold flex items-center gap-1">
                      <span>+8,20% clientes recorrentes</span>
                    </div>
                  </div>
                </div>

                {/* Middle Row: Analytics Line Chart & Top Sales Barcode (Matches reference middle section!) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Left 8 Cols: Interactive Analytics Area Line Chart */}
                  <div className="lg:col-span-8">
                    <InteractiveAnalyticsChart isLight={isLight} />
                  </div>

                  {/* Right 4 Cols: Top Sales Barcode & Breakdown (Matches Top Sales in reference) */}
                  <div className={`lg:col-span-4 p-6 rounded-2xl border flex flex-col justify-between ${
                    isLight ? 'bg-white border-slate-100 shadow-xs' : 'bg-[#111726] border-zinc-800/80'
                  }`}>
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className={`font-bold text-sm ${isLight ? 'text-slate-900' : 'text-white'}`}>
                          Serviços Mais Vendidos
                        </h3>
                        <span className="text-[11px] text-teal-600 font-semibold cursor-pointer">
                          Ver Detalhes
                        </span>
                      </div>

                      <div className="flex items-baseline gap-2 mb-3">
                        <span className={`text-2xl font-bold font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                          1.432
                        </span>
                        <span className="text-xs text-emerald-600 font-semibold">+18% este mês</span>
                      </div>

                      {/* Barcode-style mini vertical lines (Like in reference) */}
                      <div className="flex items-end gap-1 h-10 mb-4 overflow-hidden">
                        {[40, 65, 80, 50, 90, 70, 85, 95, 60, 45, 75, 85, 90, 100, 70, 60, 80, 95, 85, 75, 90, 65, 80, 95].map((h, i) => (
                          <div
                            key={i}
                            className={`flex-1 rounded-full ${i % 2 === 0 ? 'bg-teal-500' : 'bg-blue-600'}`}
                            style={{ height: `${h}%` }}
                          />
                        ))}
                      </div>

                      {/* Service Breakdown List */}
                      <div className="space-y-2.5 pt-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-2 text-slate-600">
                            <span className="w-2.5 h-2.5 rounded-sm bg-teal-500"></span>
                            Corte Degradê & Fade
                          </span>
                          <span className="font-bold text-slate-800">540 un</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-2 text-slate-600">
                            <span className="w-2.5 h-2.5 rounded-sm bg-blue-600"></span>
                            Barba & Toalha Quente
                          </span>
                          <span className="font-bold text-slate-800">420 un</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-2 text-slate-600">
                            <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500"></span>
                            Combo Completo
                          </span>
                          <span className="font-bold text-slate-800">280 un</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Bottom Section: Modern SaaS Products/Bookings Schedule & Table */}
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className={`font-bold text-base ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        Agenda & Atendimentos da Barbearia
                      </h3>
                      <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                        Visualização dinâmica em grade horária (estilo Google Calendar) e controle da recepção
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {/* View Switcher Pill (Google Calendar vs Classic Table) */}
                      <div className={`p-1 rounded-xl border flex items-center gap-1 ${
                        isLight ? 'bg-slate-100/90 border-slate-200 shadow-2xs' : 'bg-zinc-900 border-zinc-700'
                      }`}>
                        <button
                          onClick={() => setScheduleViewType('calendar')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                            scheduleViewType === 'calendar'
                              ? 'bg-teal-600 text-white shadow-xs'
                              : isLight
                                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                          }`}
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span><span className="hidden sm:inline">Grade Visual </span>(Google Calendar)</span>
                        </button>
                        <button
                          onClick={() => setScheduleViewType('table')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                            scheduleViewType === 'table'
                              ? 'bg-teal-600 text-white shadow-xs'
                              : isLight
                                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                          }`}
                        >
                          <LayoutDashboard className="w-3.5 h-3.5" />
                          <span>Tabela</span>
                        </button>
                      </div>

                      <button
                        onClick={() => handleOpenQuickBooking()}
                        className="px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-500 transition-all cursor-pointer shadow-sm flex items-center gap-1.5 active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span><span className="hidden sm:inline">Novo </span>Agendamento</span>
                      </button>
                    </div>
                  </div>

                  {scheduleViewType === 'calendar' ? (
                    <VisualCalendarSchedule
                      bookings={bookings}
                      barbers={barbers}
                      services={config.services}
                      isLight={isLight}
                      onQuickAddBooking={handleOpenQuickBooking}
                      onUpdateBookingStatus={updateBookingStatus}
                      onOpenWhatsApp={handleOpenClientWhatsApp}
                    />
                  ) : (
                    <div className={`p-6 rounded-2xl border ${
                      isLight ? 'bg-white border-slate-100 shadow-xs' : 'bg-[#111726] border-zinc-800/80'
                    }`}>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                        <div>
                          <h4 className={`font-bold text-sm ${isLight ? 'text-slate-900' : 'text-white'}`}>
                            Lista de Atendimentos Agendados para Hoje
                          </h4>
                          <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                            Controle direto da recepção e status de atendimento
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 ${
                            isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-white/5 border-zinc-700 text-zinc-300'
                          }`}>
                            <span>Todos os Status</span>
                            <ChevronDown className="w-3 h-3 text-slate-400" />
                          </div>

                          <button
                            onClick={() => handleOpenQuickBooking()}
                            className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-500 transition-all cursor-pointer shadow-sm flex items-center gap-1.5"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Adicionar</span>
                          </button>
                        </div>
                      </div>

                      {/* Desktop Table View (Hidden on mobile to guarantee zero text collisions) */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left text-xs min-w-[700px]">
                          <thead>
                            <tr className={`border-b ${isLight ? 'border-slate-100 text-slate-400' : 'border-zinc-800 text-zinc-500'}`}>
                              <th className="pb-3 font-semibold uppercase text-[10px] tracking-wider w-8 whitespace-nowrap">
                                <input type="checkbox" className="rounded-sm accent-teal-600" />
                              </th>
                              <th className="pb-3 font-semibold uppercase text-[10px] tracking-wider whitespace-nowrap">Cliente & Serviço</th>
                              <th className="pb-3 font-semibold uppercase text-[10px] tracking-wider whitespace-nowrap">Barbeiro</th>
                              <th className="pb-3 font-semibold uppercase text-[10px] tracking-wider whitespace-nowrap">Horário</th>
                              <th className="pb-3 font-semibold uppercase text-[10px] tracking-wider whitespace-nowrap">Valor</th>
                              <th className="pb-3 font-semibold uppercase text-[10px] tracking-wider whitespace-nowrap">Status</th>
                              <th className="pb-3 font-semibold uppercase text-[10px] tracking-wider whitespace-nowrap text-right">Ações</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                            {displayedBookings.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-slate-400">
                                  Nenhum atendimento agendado encontrado para hoje.
                                </td>
                              </tr>
                            ) : (
                              displayedBookings.map((b) => (
                                <tr 
                                  key={b.id} 
                                  onClick={() => setSelectedBookingForDetails(b)}
                                  className={`hover:bg-slate-50/60 dark:hover:bg-white/5 transition-colors cursor-pointer group`}
                                  title="Clique para ver detalhes completos"
                                >
                                  <td className="py-3.5 whitespace-nowrap" onClick={e => e.stopPropagation()}>
                                    <input type="checkbox" className="rounded-sm accent-teal-600" />
                                  </td>
                                  <td className="py-3.5 whitespace-nowrap">
                                    <div className="font-bold text-slate-800 dark:text-white truncate max-w-[200px]">{b.clientName}</div>
                                    <div className="text-[11px] text-slate-500 truncate max-w-[240px]" title={b.serviceName}>
                                      {b.serviceName} ({b.serviceDuration})
                                    </div>
                                  </td>
                                  <td className="py-3.5 font-medium text-slate-600 dark:text-zinc-300 whitespace-nowrap">
                                    {b.barberName}
                                  </td>
                                  <td className="py-3.5 font-mono font-bold text-slate-800 dark:text-zinc-200 whitespace-nowrap">
                                    {b.time}
                                  </td>
                                  <td className="py-3.5 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                                    R$ {b.servicePrice},00
                                  </td>
                                  <td className="py-3.5 whitespace-nowrap">
                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                      b.status === 'completed'
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : b.status === 'cancelled'
                                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                          : 'bg-teal-50 text-teal-700 border border-teal-200'
                                    }`}>
                                      <span className={`w-1.5 h-1.5 rounded-full ${
                                        b.status === 'completed' ? 'bg-emerald-500' : b.status === 'cancelled' ? 'bg-rose-500' : 'bg-teal-500'
                                      }`}></span>
                                      {b.status === 'completed' ? 'Concluído' : b.status === 'cancelled' ? 'Cancelado' : 'Confirmado'}
                                    </span>
                                  </td>
                                  <td className="py-3.5 text-right whitespace-nowrap space-x-1" onClick={e => e.stopPropagation()}>
                                    <button
                                      onClick={() => handleOpenClientWhatsApp(b)}
                                      className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                                      title="Falar no WhatsApp"
                                    >
                                      <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                                    </button>
                                    {b.status === 'confirmed' && (
                                      <button
                                        onClick={() => updateBookingStatus(b.id, 'completed')}
                                        className="p-1.5 rounded-lg text-teal-600 hover:bg-teal-50 transition-colors cursor-pointer"
                                        title="Concluir Atendimento"
                                      >
                                        <CheckCheck className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                    {b.status === 'confirmed' && (
                                      <button
                                        onClick={() => updateBookingStatus(b.id, 'cancelled')}
                                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                                        title="Cancelar Horário"
                                      >
                                        <XCircle className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile Card List View (Optimized 100% for Smartphones - Zero collisions) */}
                      <div className="block md:hidden space-y-3">
                        {displayedBookings.length === 0 ? (
                          <div className="py-8 text-center text-slate-400 text-xs">
                            Nenhum atendimento agendado encontrado para hoje.
                          </div>
                        ) : (
                          displayedBookings.map((b) => (
                            <div
                              key={b.id}
                              onClick={() => setSelectedBookingForDetails(b)}
                              className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                                isLight 
                                  ? 'bg-slate-50/70 hover:bg-slate-100/90 border-slate-200/80 shadow-2xs' 
                                  : 'bg-white/[0.03] hover:bg-white/[0.06] border-zinc-800'
                              }`}
                            >
                              {/* Top row: Client name + Time badge + Status badge */}
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                                  {b.clientName}
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className="font-mono text-xs font-bold text-slate-800 dark:text-zinc-200 bg-white dark:bg-zinc-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-zinc-700">
                                    {b.time}
                                  </span>
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                    b.status === 'completed'
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : b.status === 'cancelled'
                                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                        : 'bg-teal-50 text-teal-700 border border-teal-200'
                                  }`}>
                                    {b.status === 'completed' ? 'Concluído' : b.status === 'cancelled' ? 'Cancelado' : 'Confirmado'}
                                  </span>
                                </div>
                              </div>

                              {/* Middle row: Service name (single line truncated) + Price */}
                              <div className="flex items-center justify-between gap-3 text-xs mb-2.5">
                                <div className="text-slate-600 dark:text-zinc-400 truncate flex items-center gap-1.5 min-w-0">
                                  <Scissors className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                                  <span className="truncate font-medium">{b.serviceName}</span>
                                  <span className="text-[10px] text-slate-400 shrink-0 font-mono">({b.serviceDuration})</span>
                                </div>
                                <span className="font-mono font-extrabold text-sm text-slate-900 dark:text-white whitespace-nowrap shrink-0">
                                  R$ {b.servicePrice},00
                                </span>
                              </div>

                              {/* Bottom row: Barber + Quick Actions */}
                              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-zinc-800 text-xs">
                                <div className="flex items-center gap-1.5 text-slate-500 dark:text-zinc-400 truncate">
                                  <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0"></span>
                                  <span className="font-medium text-[11px] truncate">{b.barberName}</span>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0" onClick={e => e.stopPropagation()}>
                                  <button
                                    onClick={() => handleOpenClientWhatsApp(b)}
                                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-[11px] font-semibold transition-colors cursor-pointer"
                                  >
                                    <WhatsAppIcon className="w-3 h-3 fill-current" />
                                    <span>WhatsApp</span>
                                  </button>
                                  {b.status === 'confirmed' && (
                                    <button
                                      onClick={() => updateBookingStatus(b.id, 'completed')}
                                      className="p-1 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 transition-colors cursor-pointer"
                                      title="Concluir Atendimento"
                                    >
                                      <CheckCheck className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  <button
                                    onClick={() => setSelectedBookingForDetails(b)}
                                    className="px-2 py-1 rounded-lg text-slate-600 dark:text-zinc-300 hover:bg-slate-200/60 dark:hover:bg-zinc-800 text-[11px] font-semibold transition-colors cursor-pointer"
                                  >
                                    Ver Detalhes
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 2: SERVIÇOS & PREÇOS (Cards Modernos)                */}
            {/* ======================================================== */}
            {activeTab === 'services' && (
              <div className={`p-6 rounded-2xl border ${isLight ? 'bg-white border-slate-100 shadow-xs' : 'bg-[#111726] border-zinc-800/80'} space-y-6`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className={`text-xl font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      Catálogo de Serviços & Tabela de Preços
                    </h2>
                    <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                      Altere valores e procedimentos. Reflete instantaneamente no site dos clientes.
                    </p>
                  </div>

                  <button
                    onClick={() => setShowAddServiceModal(true)}
                    className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-teal-600 hover:bg-teal-500 transition-all cursor-pointer shadow-sm flex items-center gap-2"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Novo Serviço</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {config.services.map((service) => (
                    <div
                      key={service.id}
                      className={`p-4 rounded-xl border flex items-center justify-between gap-4 transition-colors ${
                        isLight ? 'bg-slate-50/70 border-slate-200/80 hover:bg-slate-50' : 'bg-white/5 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-slate-800">{service.name}</h4>
                          {service.popular && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800">
                              Popular
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{service.description}</p>
                        <span className="text-[11px] text-slate-400 font-mono mt-1 block">
                          Duração: {service.duration}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 uppercase block">Preço</span>
                          <span className="font-mono text-base font-bold text-slate-900">
                            R$ {service.price},00
                          </span>
                        </div>

                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              const newPrice = prompt(`Novo preço para ${service.name} (R$):`, service.price.toString());
                              if (newPrice && !isNaN(Number(newPrice))) {
                                updateService(service.id, { price: Number(newPrice) });
                              }
                            }}
                            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 shadow-xs cursor-pointer"
                            title="Alterar Preço"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Deseja remover o serviço "${service.name}"?`)) {
                                deleteService(service.id);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-white border border-slate-200 text-rose-500 hover:bg-rose-50 shadow-xs cursor-pointer"
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 3: EQUIPE DE BARBEIROS                              */}
            {/* ======================================================== */}
            {activeTab === 'barbers' && (
              <div className={`p-6 rounded-2xl border ${isLight ? 'bg-white border-slate-100 shadow-xs' : 'bg-[#111726] border-zinc-800/80'} space-y-6`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className={`text-xl font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      Equipe de Barbeiros
                    </h2>
                    <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                      Profissionais cadastrados para atendimento na barbearia.
                    </p>
                  </div>

                  <button
                    onClick={() => setShowAddBarberModal(true)}
                    className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-teal-600 hover:bg-teal-500 transition-all cursor-pointer shadow-sm flex items-center gap-2"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Novo Barbeiro</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {barbers.map((barber) => (
                    <div
                      key={barber.id}
                      className={`p-5 rounded-2xl border text-center flex flex-col justify-between items-center ${
                        isLight ? 'bg-slate-50/70 border-slate-200/80 shadow-xs' : 'bg-white/5 border-zinc-800'
                      }`}
                    >
                      <div className="relative mb-3">
                        <img
                          src={barber.photo}
                          alt={barber.name}
                          className="w-20 h-20 rounded-full object-cover border-2 border-teal-500/40 shadow-md"
                        />
                        <span 
                          className={`w-3.5 h-3.5 rounded-full absolute bottom-1 right-1 border-2 border-white ${
                            barber.active ? 'bg-emerald-500' : 'bg-slate-400'
                          }`}
                        />
                      </div>

                      <div>
                        <h4 className="font-bold text-base text-slate-900">{barber.name}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{barber.role}</p>
                        {barber.badge && (
                          <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-teal-50 text-teal-800 border border-teal-200">
                            {barber.badge}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-200/60 w-full justify-center">
                        <button
                          onClick={() => updateBarber(barber.id, { active: !barber.active })}
                          className="text-xs px-3 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer shadow-xs"
                        >
                          {barber.active ? 'Desativar' : 'Ativar'}
                        </button>
                        {barber.id !== 'any' && (
                          <button
                            onClick={() => {
                              if (confirm(`Deseja remover o barbeiro ${barber.name}?`)) {
                                deleteBarber(barber.id);
                              }
                            }}
                            className="text-xs p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 4: CLIENTES (CRM)                                    */}
            {/* ======================================================== */}
            {activeTab === 'clients' && (
              <div className={`p-6 rounded-2xl border ${isLight ? 'bg-white border-slate-100 shadow-xs' : 'bg-[#111726] border-zinc-800/80'} space-y-6`}>
                <div className="pb-4 border-b border-slate-100">
                  <h2 className={`text-xl font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    Base de Clientes & Fidelização
                  </h2>
                  <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                    Histórico de clientes que já agendaram. Fale diretamente com eles no WhatsApp!
                  </p>
                </div>

                <div className="space-y-3">
                  {Array.from(new Set(bookings.map(b => b.clientPhone))).map((phone) => {
                    const clientBookings = bookings.filter(b => b.clientPhone === phone);
                    const lastBooking = clientBookings[0];
                    return (
                      <div
                        key={phone}
                        className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          isLight ? 'bg-slate-50/70 border-slate-200/80' : 'bg-white/5 border-zinc-800'
                        }`}
                      >
                        <div>
                          <h4 className="font-bold text-sm sm:text-base text-slate-900">{lastBooking.clientName}</h4>
                          <p className="text-xs font-mono text-slate-500 mt-0.5">{lastBooking.clientPhone}</p>
                          <span className="text-[11px] text-slate-400 mt-1 block">
                            Total de atendimentos: <strong className="text-slate-800">{clientBookings.length}</strong> • Último serviço: {lastBooking.serviceName}
                          </span>
                        </div>

                        <button
                          onClick={() => handleOpenClientWhatsApp(lastBooking)}
                          className="px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm"
                        >
                          <WhatsAppIcon className="w-3.5 h-3.5 fill-white" />
                          <span>Falar no WhatsApp</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* TAB 5: CONFIGURAÇÕES DA LOJA                             */}
            {/* ======================================================== */}
            {activeTab === 'settings' && (
              <div className={`p-6 rounded-2xl border ${isLight ? 'bg-white border-slate-100 shadow-xs' : 'bg-[#111726] border-zinc-800/80'} space-y-6`}>
                <div className="pb-4 border-b border-slate-100">
                  <h2 className={`text-xl font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    Configurações da Barbearia & Acesso
                  </h2>
                  <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                    Gerencie os dados cadastrais da loja, credenciais de login e o tema do site dos clientes.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                      Nome da Barbearia
                    </label>
                    <input
                      type="text"
                      value={config.name}
                      onChange={(e) => updateConfig({ name: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                      Slogan / Subtítulo
                    </label>
                    <input
                      type="text"
                      value={config.tagline}
                      onChange={(e) => updateConfig({ tagline: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                      WhatsApp Oficial (com DDD)
                    </label>
                    <input
                      type="text"
                      value={config.whatsappNumber}
                      onChange={(e) => updateConfig({ whatsappNumber: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                      Bairro & Cidade
                    </label>
                    <input
                      type="text"
                      value={`${config.address.neighborhood}, ${config.address.city}`}
                      onChange={(e) => {
                        const parts = e.target.value.split(',');
                        updateConfig({
                          address: {
                            ...config.address,
                            neighborhood: parts[0]?.trim() || '',
                            city: parts[1]?.trim() || config.address.city
                          }
                        });
                      }}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-teal-500"
                    />
                  </div>
                </div>

                {/* Credenciais de Acesso do Dono (Segurança) */}
                <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70">
                  <div className="pb-3 border-b border-slate-200">
                    <h3 className="text-sm font-bold flex items-center gap-2 text-slate-900">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      Credenciais de Acesso do Proprietário
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Defina o e-mail e a senha que o dono usará para acessar este painel. Tentativas incorretas são bloqueadas.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                        E-mail de Login
                      </label>
                      <input
                        type="email"
                        value={ownerCreds.email}
                        onChange={(e) => setOwnerCreds({ ...ownerCreds, email: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                        Senha de Acesso
                      </label>
                      <input
                        type="text"
                        value={ownerCreds.password}
                        onChange={(e) => setOwnerCreds({ ...ownerCreds, password: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-200">
                    <span className="text-xs text-slate-500">
                      {saveCredsSuccess ? '✅ Credenciais salvas com sucesso!' : 'Mantenha sua senha em sigilo.'}
                    </span>
                    <button
                      type="button"
                      onClick={handleSaveCredentials}
                      className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-teal-600 hover:bg-teal-500 shadow-sm cursor-pointer"
                    >
                      Salvar Novas Credenciais
                    </button>
                  </div>
                </div>

                {/* Paleta de Cores do Site dos Clientes */}
                <div className="pt-4 border-t border-slate-200">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-900 mb-1">
                    Paleta de Cores do Site dos Clientes
                  </label>
                  <p className="text-xs text-slate-500 mb-3">
                    Defina qual tema os clientes verão ao abrir a Landing Page e o Portal de Agendamento.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(['champagne', 'titanium', 'terracotta'] as ThemePalette[]).map((tKey) => {
                      const isSelected = currentTheme === tKey;
                      return (
                        <div
                          key={tKey}
                          onClick={() => setTheme(tKey)}
                          className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                            isSelected 
                              ? 'bg-teal-50/70 border-teal-500 shadow-sm ring-2 ring-teal-500/20' 
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-5 h-5 rounded-full shadow-xs"
                              style={{ backgroundColor: themes[tKey].accent }}
                            />
                            <span className="font-bold text-sm capitalize text-slate-800">
                              {themes[tKey].name}
                            </span>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-teal-600" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

          </main>
        </div>

      {/* ======================================================== */}
      {/* MODAL: NOVO AGENDAMENTO RÁPIDO (BALCÃO)                  */}
      {/* ======================================================== */}
      {showAddBookingModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Novo Agendamento (Balcão)
              </h3>
              <p className="text-xs text-slate-500">
                Cadastre um cliente presencial ou por telefone na agenda de hoje.
              </p>
            </div>

            <form onSubmit={handleCreateManualBooking} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                  Nome do Cliente *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Carlos Alberto"
                  value={manualBookingData.clientName}
                  onChange={e => setManualBookingData({ ...manualBookingData, clientName: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                  WhatsApp (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="(11) 99999-9999"
                  value={manualBookingData.clientPhone}
                  onChange={e => setManualBookingData({ ...manualBookingData, clientPhone: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                    Serviço
                  </label>
                  <select
                    value={manualBookingData.serviceId}
                    onChange={e => setManualBookingData({ ...manualBookingData, serviceId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none"
                  >
                    {config.services.map(s => (
                      <option key={s.id} value={s.id}>{s.name} (R$ {s.price})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                    Barbeiro
                  </label>
                  <select
                    value={manualBookingData.barberId}
                    onChange={e => setManualBookingData({ ...manualBookingData, barberId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none"
                  >
                    {barbers.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                    Data do Atendimento
                  </label>
                  <input
                    type="date"
                    value={manualBookingData.date}
                    onChange={e => setManualBookingData({ ...manualBookingData, date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                    Horário
                  </label>
                  <input
                    type="time"
                    value={manualBookingData.time}
                    onChange={e => setManualBookingData({ ...manualBookingData, time: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddBookingModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-teal-600 hover:bg-teal-500 shadow-sm cursor-pointer"
                >
                  Adicionar na Agenda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: NOVO SERVIÇO                                      */}
      {/* ======================================================== */}
      {showAddServiceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Cadastrar Novo Serviço
              </h3>
              <p className="text-xs text-slate-500">
                Adicione um procedimento ao catálogo de agendamentos.
              </p>
            </div>

            <form onSubmit={handleCreateService} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                  Nome do Serviço *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Platinado / Nevou"
                  value={newServiceData.name}
                  onChange={e => setNewServiceData({ ...newServiceData, name: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                    Preço (R$) *
                  </label>
                  <input
                    type="number"
                    required
                    value={newServiceData.price}
                    onChange={e => setNewServiceData({ ...newServiceData, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                    Duração Estimada
                  </label>
                  <input
                    type="text"
                    value={newServiceData.duration}
                    onChange={e => setNewServiceData({ ...newServiceData, duration: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                  Categoria
                </label>
                <select
                  value={newServiceData.category}
                  onChange={e => setNewServiceData({ ...newServiceData, category: e.target.value as any })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs bg-white capitalize focus:outline-none"
                >
                  <option value="cabelo">Cabelo</option>
                  <option value="barba">Barba</option>
                  <option value="combo">Combo</option>
                  <option value="acabamento">Acabamento</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                  Descrição Breve
                </label>
                <textarea
                  rows={2}
                  value={newServiceData.description}
                  onChange={e => setNewServiceData({ ...newServiceData, description: e.target.value })}
                  placeholder="Ex: Descoloração global com hidratação profunda."
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddServiceModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-teal-600 hover:bg-teal-500 shadow-sm cursor-pointer"
                >
                  Salvar Serviço
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: NOVO BARBEIRO                                     */}
      {/* ======================================================== */}
      {showAddBarberModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Cadastrar Novo Barbeiro
              </h3>
              <p className="text-xs text-slate-500">
                Adicione um profissional à equipe da barbearia.
              </p>
            </div>

            <form onSubmit={handleCreateBarber} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Rodrigo Mendes"
                  value={newBarberData.name}
                  onChange={e => setNewBarberData({ ...newBarberData, name: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                  Especialidade / Cargo
                </label>
                <input
                  type="text"
                  value={newBarberData.role}
                  onChange={e => setNewBarberData({ ...newBarberData, role: e.target.value })}
                  placeholder="Ex: Especialista em Fade"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-slate-600 mb-1">
                  Destaque / Crachá
                </label>
                <input
                  type="text"
                  value={newBarberData.badge}
                  onChange={e => setNewBarberData({ ...newBarberData, badge: e.target.value })}
                  placeholder="Ex: Cortes Modernos"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddBarberModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-teal-600 hover:bg-teal-500 shadow-sm cursor-pointer"
                >
                  Salvar Barbeiro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: DETALHES COMPLETOS DO AGENDAMENTO                 */}
      {/* ======================================================== */}
      {selectedBookingForDetails && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className={`rounded-3xl max-w-md w-full p-6 shadow-2xl border transition-all space-y-5 ${
            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#141A2D] border-zinc-700 text-white'
          }`}>
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-1.5 ${
                  selectedBookingForDetails.status === 'completed'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : selectedBookingForDetails.status === 'cancelled'
                      ? 'bg-rose-100 text-rose-800 border border-rose-300'
                      : 'bg-teal-100 text-teal-800 border border-teal-300'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    selectedBookingForDetails.status === 'completed' ? 'bg-emerald-600' : selectedBookingForDetails.status === 'cancelled' ? 'bg-rose-600' : 'bg-teal-600'
                  }`}></span>
                  {selectedBookingForDetails.status === 'completed' ? 'Atendimento Concluído' : selectedBookingForDetails.status === 'cancelled' ? 'Cancelado' : 'Agendamento Confirmado'}
                </span>
                <h3 className={`text-lg font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {selectedBookingForDetails.clientName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedBookingForDetails(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Details List */}
            <div className="space-y-3 text-xs divide-y divide-slate-100 dark:divide-zinc-800">
              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500 dark:text-zinc-400">Serviço Completo:</span>
                <span className="font-bold text-right">{selectedBookingForDetails.serviceName} ({selectedBookingForDetails.serviceDuration})</span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500 dark:text-zinc-400">Barbeiro Designado:</span>
                <span className="font-bold text-teal-600">{selectedBookingForDetails.barberName}</span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500 dark:text-zinc-400">Data & Horário:</span>
                <span className="font-mono font-bold">
                  {selectedBookingForDetails.date} às {selectedBookingForDetails.time}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500 dark:text-zinc-400">Valor do Procedimento:</span>
                <span className="font-mono font-bold text-sm text-emerald-600 dark:text-emerald-400">
                  R$ {selectedBookingForDetails.servicePrice},00
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500 dark:text-zinc-400">Telefone / WhatsApp:</span>
                <span className="font-mono font-semibold">{selectedBookingForDetails.clientPhone}</span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500 dark:text-zinc-400">Forma de Pagamento:</span>
                <span className="uppercase font-semibold tracking-wider text-[11px]">
                  {selectedBookingForDetails.paymentMethod === 'pix' ? '💠 Pix Instantâneo' : selectedBookingForDetails.paymentMethod === 'card' ? '💳 Cartão de Crédito/Débito' : '💵 Pagamento Presencial'}
                </span>
              </div>
            </div>

            {/* Status Change & Actions */}
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => handleOpenClientWhatsApp(selectedBookingForDetails)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <WhatsAppIcon className="w-4 h-4 fill-current" />
                <span>Conversar no WhatsApp com {selectedBookingForDetails.clientName.split(' ')[0]}</span>
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {selectedBookingForDetails.status !== 'completed' && (
                  <button
                    onClick={() => {
                      updateBookingStatus(selectedBookingForDetails.id, 'completed');
                      setSelectedBookingForDetails({ ...selectedBookingForDetails, status: 'completed' });
                    }}
                    className="py-2 px-3 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-500 transition-colors shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Concluir Corte</span>
                  </button>
                )}

                {selectedBookingForDetails.status !== 'confirmed' && (
                  <button
                    onClick={() => {
                      updateBookingStatus(selectedBookingForDetails.id, 'confirmed');
                      setSelectedBookingForDetails({ ...selectedBookingForDetails, status: 'confirmed' });
                    }}
                    className="py-2 px-3 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-200 transition-colors shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Reabrir / Confirmar</span>
                  </button>
                )}

                {selectedBookingForDetails.status !== 'cancelled' && (
                  <button
                    onClick={() => {
                      updateBookingStatus(selectedBookingForDetails.id, 'cancelled');
                      setSelectedBookingForDetails({ ...selectedBookingForDetails, status: 'cancelled' });
                    }}
                    className="py-2 px-3 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Cancelar Horário</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Simple UserCheck Icon Helper for Navigation
const UserCheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <polyline points="16 11 18 13 22 9" />
  </svg>
);
