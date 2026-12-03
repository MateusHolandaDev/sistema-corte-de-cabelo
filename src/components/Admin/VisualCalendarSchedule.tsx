import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  User, 
  CheckCheck, 
  XCircle, 
  MessageCircle, 
  Filter, 
  CalendarDays,
  Sparkles,
  Check,
  X
} from 'lucide-react';
import type { BookingRecord, BarberItem } from '../../context/BarbershopContext';
import type { ServiceItem } from '../../data/barbershop-data';

interface VisualCalendarScheduleProps {
  bookings: BookingRecord[];
  barbers: BarberItem[];
  services?: ServiceItem[];
  isLight: boolean;
  onQuickAddBooking: (barberId?: string, time?: string, date?: string) => void;
  onUpdateBookingStatus: (id: string, status: BookingRecord['status']) => void;
  onOpenWhatsApp: (booking: BookingRecord) => void;
}

// Operating hours config: 08:00 to 20:00 (8 AM to 8 PM)
const START_HOUR = 8;
const END_HOUR = 20;
const TOTAL_HOURS = END_HOUR - START_HOUR;
const HOUR_HEIGHT = 76; // pixels per 1 hour slot
const HOURS_LIST = Array.from({ length: TOTAL_HOURS + 1 }, (_, i) => START_HOUR + i);

// Helper to parse duration string (e.g. "40 min", "70 min", "1h 20m")
function parseDurationMinutes(durationStr?: string): number {
  if (!durationStr) return 40;
  const lower = durationStr.toLowerCase();
  let minutes = 0;
  const hourMatch = lower.match(/(\d+)\s*h/);
  if (hourMatch) {
    minutes += parseInt(hourMatch[1], 10) * 60;
  }
  const minMatch = lower.match(/(\d+)\s*m/);
  if (minMatch) {
    minutes += parseInt(minMatch[1], 10);
  } else if (!hourMatch) {
    const rawNumber = lower.match(/\d+/);
    if (rawNumber) {
      minutes = parseInt(rawNumber[0], 10);
    }
  }
  return minutes > 0 ? minutes : 40;
}

// Calculate end time string "HH:mm" from start time and duration
function calculateEndTime(startTime: string, durationMinutes: number): string {
  const [hStr, mStr] = (startTime || '09:00').split(':');
  const h = parseInt(hStr, 10) || 0;
  const m = parseInt(mStr, 10) || 0;
  const totalMin = h * 60 + m + durationMinutes;
  const endH = Math.floor(totalMin / 60) % 24;
  const endM = totalMin % 60;
  return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
}

// Format date into short format for mobile (e.g. "16 Nov (Seg)")
function formatShortDate(dateStr: string): string {
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day, 12, 0, 0);
    const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(dateObj).replace('.', '');
    const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(dateObj).replace('.', '');
    return `${day} ${monthName.charAt(0).toUpperCase() + monthName.slice(1)} (${weekday.toUpperCase()})`;
  } catch {
    return dateStr;
  }
}

// Format date into human readable Portuguese (e.g. "Segunda-feira, 16 de Novembro")
function formatFullDate(dateStr: string): string {
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day, 12, 0, 0);
    const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(dateObj);
    const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(dateObj);
    return `${weekday.charAt(0).toUpperCase() + weekday.slice(1)}, ${day} de ${monthName.charAt(0).toUpperCase() + monthName.slice(1)}`;
  } catch {
    return dateStr;
  }
}

// Get dates of the week (Monday to Sunday) containing target date
function getWeekDates(centerDateStr: string): string[] {
  const [year, month, day] = centerDateStr.split('-').map(Number);
  const current = new Date(year, month - 1, day, 12, 0, 0);
  const dayOfWeek = current.getDay(); // 0 is Sunday, 1 is Monday...
  // Convert so Monday is 0, Sunday is 6
  const distanceToMonday = (dayOfWeek + 6) % 7;
  const monday = new Date(current);
  monday.setDate(current.getDate() - distanceToMonday);

  const week: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dayStr = String(d.getDate()).padStart(2, '0');
    week.push(`${y}-${m}-${dayStr}`);
  }
  return week;
}

export const VisualCalendarSchedule: React.FC<VisualCalendarScheduleProps> = ({
  bookings,
  barbers,
  isLight,
  onQuickAddBooking,
  onUpdateBookingStatus,
  onOpenWhatsApp
}) => {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [viewMode, setViewMode] = useState<'day-barbers' | 'week'>('day-barbers');
  const [selectedBarberFilter, setSelectedBarberFilter] = useState<string>('all');
  const [activeMobileBarberTab, setActiveMobileBarberTab] = useState<string>('all');
  
  // Modal / Popover state for booking card details
  const [inspectedBooking, setInspectedBooking] = useState<BookingRecord | null>(null);

  // Live real-time clock indicator (updates every 30 seconds)
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(interval);
  }, []);

  // Filter staff barbers (ignore 'any' meta-option for column headers)
  const staffBarbers = useMemo(() => {
    const filtered = barbers.filter(b => b.id !== 'any' && b.active);
    return filtered.length > 0 ? filtered : barbers.filter(b => b.active);
  }, [barbers]);

  // Set default active barber tab for mobile if not set
  useEffect(() => {
    if (staffBarbers.length > 0 && (!activeMobileBarberTab || (activeMobileBarberTab !== 'all' && !staffBarbers.some(b => b.id === activeMobileBarberTab)))) {
      setActiveMobileBarberTab('all');
    }
  }, [staffBarbers, activeMobileBarberTab]);

  // Active barbers displayed in the resource columns
  const displayedStaffBarbers = useMemo(() => {
    if (activeMobileBarberTab !== 'all') {
      const match = staffBarbers.filter(b => b.id === activeMobileBarberTab);
      if (match.length > 0) return match;
    }
    if (selectedBarberFilter !== 'all') {
      const match = staffBarbers.filter(b => b.id === selectedBarberFilter);
      if (match.length > 0) return match;
    }
    return staffBarbers;
  }, [staffBarbers, activeMobileBarberTab, selectedBarberFilter]);

  // Bookings for selected date
  const selectedDateBookings = useMemo(() => {
    return bookings.filter(b => b.date === selectedDate);
  }, [bookings, selectedDate]);

  // Bookings for week view (filtered by selected barber if chosen)
  const weekDisplayBookings = useMemo(() => {
    if (selectedBarberFilter === 'all') return bookings;
    return bookings.filter(b => b.barberId === selectedBarberFilter);
  }, [bookings, selectedBarberFilter]);

  // Daily summary stats
  const dailyConfirmedCount = selectedDateBookings.filter(b => b.status === 'confirmed').length;
  const dailyCompletedCount = selectedDateBookings.filter(b => b.status === 'completed').length;
  const dailyTotalRevenue = selectedDateBookings
    .filter(b => b.status !== 'cancelled')
    .reduce((sum, b) => sum + (b.servicePrice || 0), 0);

  // Navigation handlers
  const handlePrev = () => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d, 12, 0, 0);
    const delta = viewMode === 'week' ? 7 : 1;
    dateObj.setDate(dateObj.getDate() - delta);
    setSelectedDate(dateObj.toISOString().split('T')[0]);
  };

  const handleNext = () => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d, 12, 0, 0);
    const delta = viewMode === 'week' ? 7 : 1;
    dateObj.setDate(dateObj.getDate() + delta);
    setSelectedDate(dateObj.toISOString().split('T')[0]);
  };

  const handleToday = () => {
    setSelectedDate(todayStr);
  };

  // Week dates for week view
  const currentWeekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate]);

  // Calculate live current-time indicator offset
  const isSelectedDateToday = selectedDate === todayStr;
  const currentMinutesFromStart = useMemo(() => {
    if (!isSelectedDateToday) return null;
    const hours = currentTime.getHours();
    const minutes = currentTime.getMinutes();
    const totalMin = hours * 60 + minutes;
    const startMin = START_HOUR * 60;
    const endMin = END_HOUR * 60;
    if (totalMin < startMin || totalMin > endMin) return null;
    return totalMin - startMin;
  }, [currentTime, isSelectedDateToday]);

  const currentIndicatorTopPx = currentMinutesFromStart !== null 
    ? (currentMinutesFromStart / 60) * HOUR_HEIGHT 
    : null;

  // Auto scroll to current time or 09:00 on first render
  const gridContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (gridContainerRef.current) {
      // scroll to ~08:30 (approx 40px)
      const targetScroll = currentIndicatorTopPx ? Math.max(0, currentIndicatorTopPx - 100) : 40;
      gridContainerRef.current.scrollTop = targetScroll;
    }
  }, []);

  return (
    <div className={`rounded-2xl border transition-all ${
      isLight ? 'bg-white border-slate-200/90 shadow-xs' : 'bg-[#111726] border-zinc-800/80 shadow-md'
    }`}>
      {/* ======================================================== */}
      {/* 1. TOP CONTROLS & NAVIGATION BAR                        */}
      {/* ======================================================== */}
      <div className={`p-4 sm:p-5 border-b flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
        isLight ? 'border-slate-100 bg-slate-50/40' : 'border-zinc-800/80 bg-white/[0.02]'
      }`}>
        {/* Left: Date Navigation & "Hoje" Quick Jump */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center rounded-xl border p-0.5 shadow-2xs bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700">
            <button
              onClick={handlePrev}
              title={viewMode === 'week' ? "Semana anterior" : "Dia anterior"}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-zinc-800 text-zinc-300'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleToday}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                isSelectedDateToday 
                  ? 'bg-teal-600 text-white shadow-2xs' 
                  : isLight 
                    ? 'text-slate-700 hover:bg-slate-100' 
                    : 'text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              Hoje
            </button>
            <button
              onClick={handleNext}
              title={viewMode === 'week' ? "Próxima semana" : "Próximo dia"}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-zinc-800 text-zinc-300'
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Formatted Date Header & Native DatePicker */}
          <div className="relative flex items-center">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 shadow-2xs">
              <CalendarIcon className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span className={`text-xs font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {viewMode === 'week' ? (
                  <>
                    <span className="sm:hidden">{currentWeekDates[0].split('-')[2]}/{currentWeekDates[0].split('-')[1]} - {currentWeekDates[6].split('-')[2]}/{currentWeekDates[6].split('-')[1]}</span>
                    <span className="hidden sm:inline">Semana de {currentWeekDates[0].split('-')[2]}/{currentWeekDates[0].split('-')[1]} a {currentWeekDates[6].split('-')[2]}/{currentWeekDates[6].split('-')[1]}</span>
                  </>
                ) : (
                  <>
                    <span className="sm:hidden">{formatShortDate(selectedDate)}</span>
                    <span className="hidden sm:inline">{formatFullDate(selectedDate)}</span>
                  </>
                )}
              </span>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                title="Escolher data específica"
              />
            </div>
            {isSelectedDateToday && (
              <span className="ml-2 hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-teal-50 text-teal-700 border border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse"></span>
                Hoje
              </span>
            )}
          </div>
        </div>

        {/* Right: View Switcher, Stats & Quick Add */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Day / Week View Switcher Pill */}
          <div className={`p-1 rounded-xl border flex items-center gap-1 ${
            isLight ? 'bg-white border-slate-200 shadow-2xs' : 'bg-zinc-900 border-zinc-700'
          }`}>
            <button
              onClick={() => setViewMode('day-barbers')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'day-barbers'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span><span className="hidden sm:inline">Por </span>Barbeiro</span>
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'week'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Semana</span>
            </button>
          </div>

          {/* Barber Filter (especially great for Week view and overview) */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedBarberFilter}
              onChange={(e) => {
                setSelectedBarberFilter(e.target.value);
                setActiveMobileBarberTab(e.target.value);
              }}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold focus:outline-none cursor-pointer ${
                isLight ? 'bg-white border-slate-200 text-slate-700' : 'bg-zinc-900 border-zinc-700 text-zinc-300'
              }`}
              title="Filtrar por Barbeiro"
            >
              <option value="all">Todos os Barbeiros</option>
              {staffBarbers.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          {/* Quick Add Button */}
          <button
            onClick={() => onQuickAddBooking(staffBarbers[0]?.id, '15:00', selectedDate)}
            className="px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-500 transition-all cursor-pointer shadow-sm flex items-center gap-1.5 active:scale-95 ml-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span><span className="hidden sm:inline">Agendar </span>Horário</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. MINI STATS BAR (Today's summary metrics)              */}
      {/* ======================================================== */}
      <div className={`px-4 sm:px-6 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 text-xs ${
        isLight ? 'bg-slate-50/80 border-slate-100 text-slate-600' : 'bg-white/[0.01] border-zinc-800/60 text-zinc-400'
      }`}>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500 dark:text-zinc-400">Total Agendado:</span>
            <span className={`font-mono font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {selectedDateBookings.length} {selectedDateBookings.length === 1 ? 'cliente' : 'clientes'}
            </span>
          </div>

          <div className="hidden sm:inline-block w-1 h-1 rounded-full bg-slate-300 dark:bg-zinc-700"></div>

          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500 dark:text-zinc-400">Status:</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              {dailyCompletedCount} concluídos
            </span>
            <span className="text-slate-400">•</span>
            <span className="text-teal-600 dark:text-teal-400 font-bold">
              {dailyConfirmedCount} confirmados
            </span>
          </div>

          <div className="hidden sm:inline-block w-1 h-1 rounded-full bg-slate-300 dark:bg-zinc-700"></div>

          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-500 dark:text-zinc-400">Faturamento Previsto:</span>
            <span className="font-mono font-extrabold text-teal-600 dark:text-teal-400">
              R$ {dailyTotalRevenue.toFixed(2).replace('.', ',')}
            </span>
          </div>
        </div>

        <div className="hidden md:flex text-[11px] text-slate-400 dark:text-zinc-500 items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-teal-500 shrink-0" />
          <span>Dica: Clique em qualquer horário vazio para agendar diretamente</span>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. MOBILE BARBER SWITCHER (Tabs visible on small screens) */}
      {/* ======================================================== */}
      {viewMode === 'day-barbers' && (
        <div className="md:hidden p-2.5 border-b flex items-center gap-2 overflow-x-auto no-scrollbar bg-slate-50/50 dark:bg-zinc-900/40 border-slate-100 dark:border-zinc-800">
          <button
            onClick={() => {
              setActiveMobileBarberTab('all');
              setSelectedBarberFilter('all');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
              activeMobileBarberTab === 'all'
                ? 'bg-teal-600 text-white shadow-2xs'
                : isLight
                  ? 'bg-white text-slate-700 border border-slate-200'
                  : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
            }`}
          >
            Todos os Barbeiros ({staffBarbers.length})
          </button>
          {staffBarbers.map(barber => {
            const barberBookingsCount = selectedDateBookings.filter(b => b.barberId === barber.id).length;
            const isTabActive = activeMobileBarberTab === barber.id;
            return (
              <button
                key={barber.id}
                onClick={() => {
                  setActiveMobileBarberTab(barber.id);
                  setSelectedBarberFilter(barber.id);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  isTabActive
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : isLight
                      ? 'bg-white text-slate-700 border border-slate-200'
                      : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
                }`}
              >
                <img src={barber.photo} alt={barber.name} className="w-4 h-4 rounded-full object-cover" />
                <span>{barber.name.split(' ')[0]}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  isTabActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-zinc-700 text-slate-600 dark:text-zinc-300'
                }`}>
                  {barberBookingsCount}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. THE VISUAL CALENDAR GRID CANVAS                       */}
      {/* ======================================================== */}
      <div 
        ref={gridContainerRef}
        className="relative overflow-x-auto overflow-y-auto max-h-[720px] select-none"
        style={{ scrollBehavior: 'smooth' }}
      >
        {viewMode === 'day-barbers' ? (
          /* ====================================================== */
          /* 4A. RESOURCE DAY VIEW: BARBERS SIDE BY SIDE            */
          /* ====================================================== */
          <div className={`w-full ${displayedStaffBarbers.length > 1 ? 'min-w-[480px]' : 'min-w-0'} md:min-w-full`}>
            {/* Column Headers (Sticky Top) */}
            <div className={`sticky top-0 z-30 flex border-b backdrop-blur-md ${
              isLight ? 'bg-white/95 border-slate-200/90' : 'bg-[#111726]/95 border-zinc-800'
            }`}>
              {/* Corner: Time column header */}
              <div className={`w-16 sm:w-20 shrink-0 p-3 flex flex-col justify-center items-center border-r text-center ${
                isLight ? 'border-slate-100 bg-slate-50/60 text-slate-400' : 'border-zinc-800 bg-zinc-900/60 text-zinc-500'
              }`}>
                <Clock className="w-3.5 h-3.5 text-teal-600 mb-0.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Horário</span>
              </div>

              {/* Barber Columns Header */}
              <div className="flex-1 flex divide-x divide-slate-100 dark:divide-zinc-800">
                {displayedStaffBarbers.map(barber => {
                  const barberBookings = selectedDateBookings.filter(b => b.barberId === barber.id);
                  const barberRevenue = barberBookings
                    .filter(b => b.status !== 'cancelled')
                    .reduce((acc, b) => acc + (b.servicePrice || 0), 0);

                  return (
                    <div 
                      key={barber.id}
                      className="flex-1 min-w-[180px] sm:min-w-[200px] p-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <div className="relative">
                          <img
                            src={barber.photo}
                            alt={barber.name}
                            className="w-9 h-9 rounded-full object-cover border-2 border-teal-500/40 shrink-0"
                          />
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-zinc-900"></span>
                        </div>
                        <div className="truncate text-left">
                          <h4 className={`text-xs font-bold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                            {barber.name}
                          </h4>
                          <span className="text-[10px] text-teal-600 font-medium block truncate">
                            {barber.badge || barber.role}
                          </span>
                        </div>
                      </div>

                      {/* Barber badge count & revenue */}
                      <div className="text-right shrink-0">
                        <span className="text-[11px] font-bold font-mono text-emerald-600 dark:text-emerald-400 block">
                          R$ {barberRevenue}
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-zinc-500 block">
                          {barberBookings.length} {barberBookings.length === 1 ? 'cliente' : 'clientes'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Grid Body */}
            <div className="relative flex">
              {/* Left Time Axis */}
              <div className={`w-16 sm:w-20 shrink-0 border-r relative select-none ${
                isLight ? 'border-slate-100 bg-slate-50/20' : 'border-zinc-800 bg-zinc-900/20'
              }`}>
                {HOURS_LIST.map((hour, idx) => (
                  <div
                    key={hour}
                    style={{ height: `${HOUR_HEIGHT}px` }}
                    className="relative flex items-start justify-center pt-1"
                  >
                    <span className={`text-[11px] font-mono font-semibold tracking-tight ${
                      isLight ? 'text-slate-500' : 'text-zinc-500'
                    }`}>
                      {String(hour).padStart(2, '0')}:00
                    </span>

                    {/* Half hour tick */}
                    {idx < TOTAL_HOURS && (
                      <span className={`absolute top-1/2 -translate-y-1/2 right-2 text-[9px] font-mono ${
                        isLight ? 'text-slate-300' : 'text-zinc-700'
                      }`}>
                        :30
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Columns for Barbers */}
              <div className="flex-1 flex divide-x divide-slate-100 dark:divide-zinc-800 relative">
                {/* Horizontal Grid lines across all columns */}
                <div className="absolute inset-0 pointer-events-none">
                  {HOURS_LIST.map((_, idx) => (
                    <div
                      key={idx}
                      style={{ top: `${idx * HOUR_HEIGHT}px` }}
                      className={`absolute w-full border-t ${
                        isLight ? 'border-slate-100' : 'border-zinc-800/80'
                      }`}
                    >
                      {/* Half-hour dashed line */}
                      {idx < TOTAL_HOURS && (
                        <div
                          style={{ top: `${HOUR_HEIGHT / 2}px` }}
                          className={`absolute w-full border-t border-dashed ${
                            isLight ? 'border-slate-100/70' : 'border-zinc-800/40'
                          }`}
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* Real-time Current Red Line Indicator (Google Calendar Signature Feature) */}
                {currentIndicatorTopPx !== null && (
                  <div
                    style={{ top: `${currentIndicatorTopPx}px` }}
                    className="absolute inset-x-0 z-20 pointer-events-none flex items-center"
                  >
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500 -ml-1.5 shadow-sm animate-pulse"></div>
                    <div className="flex-1 border-t-2 border-rose-500 shadow-xs"></div>
                    <span className="mr-2 px-1.5 py-0.5 rounded-full bg-rose-500 text-white font-mono text-[9px] font-bold shadow-xs">
                      {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Agora
                    </span>
                  </div>
                )}

                {/* Columns per staff barber */}
                {displayedStaffBarbers.map(barber => {
                  const barberBookings = selectedDateBookings.filter(b => b.barberId === barber.id);

                  return (
                    <div
                      key={barber.id}
                      className="flex-1 min-w-[180px] sm:min-w-[200px] relative"
                      style={{ height: `${TOTAL_HOURS * HOUR_HEIGHT}px` }}
                    >
                      {/* Interactive Clickable Empty Time Slots for Quick Booking */}
                      {HOURS_LIST.slice(0, TOTAL_HOURS).map(hour => {
                        const hourStr = String(hour).padStart(2, '0');
                        return (
                          <React.Fragment key={hour}>
                            {/* Top half: :00 */}
                            <div
                              onClick={() => onQuickAddBooking(barber.id, `${hourStr}:00`, selectedDate)}
                              style={{
                                top: `${(hour - START_HOUR) * HOUR_HEIGHT}px`,
                                height: `${HOUR_HEIGHT / 2}px`
                              }}
                              className="absolute inset-x-0 group cursor-pointer hover:bg-teal-500/5 transition-colors z-0 flex items-center justify-center"
                              title={`Clique para agendar às ${hourStr}:00 com ${barber.name}`}
                            >
                              <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold text-teal-600 bg-teal-50 dark:bg-zinc-800 px-2 py-0.5 rounded-md border border-teal-200 dark:border-zinc-700 shadow-2xs">
                                + Agendar às {hourStr}:00
                              </span>
                            </div>

                            {/* Bottom half: :30 */}
                            <div
                              onClick={() => onQuickAddBooking(barber.id, `${hourStr}:30`, selectedDate)}
                              style={{
                                top: `${(hour - START_HOUR) * HOUR_HEIGHT + (HOUR_HEIGHT / 2)}px`,
                                height: `${HOUR_HEIGHT / 2}px`
                              }}
                              className="absolute inset-x-0 group cursor-pointer hover:bg-teal-500/5 transition-colors z-0 flex items-center justify-center"
                              title={`Clique para agendar às ${hourStr}:30 com ${barber.name}`}
                            >
                              <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold text-teal-600 bg-teal-50 dark:bg-zinc-800 px-2 py-0.5 rounded-md border border-teal-200 dark:border-zinc-700 shadow-2xs">
                                + Agendar às {hourStr}:30
                              </span>
                            </div>
                          </React.Fragment>
                        );
                      })}

                      {/* Booking Event Cards (Google Calendar Block Style with Dynamic Responsiveness) */}
                      {barberBookings.map(booking => {
                        const [bHourStr, bMinStr] = (booking.time || '09:00').split(':');
                        const bHour = parseInt(bHourStr, 10);
                        const bMin = parseInt(bMinStr, 10);
                        
                        // Calculate start offset in minutes from START_HOUR
                        const startMinutes = (bHour - START_HOUR) * 60 + bMin;
                        const durationMin = parseDurationMinutes(booking.serviceDuration);
                        const endTimeStr = calculateEndTime(booking.time, durationMin);

                        // Position calculation
                        const topPx = (startMinutes / 60) * HOUR_HEIGHT;
                        const heightPx = Math.max((durationMin / 60) * HOUR_HEIGHT, 42);

                        const isCompleted = booking.status === 'completed';
                        const isCancelled = booking.status === 'cancelled';
                        const isConfirmed = booking.status === 'confirmed';

                        const isMini = heightPx < 50;
                        const isCompact = heightPx >= 50 && heightPx < 76;

                        const cardTheme = isCompleted
                          ? isLight
                            ? 'bg-emerald-50/95 border-emerald-300 text-emerald-950 hover:border-emerald-500'
                            : 'bg-emerald-950/40 border-emerald-700/60 text-emerald-100 hover:border-emerald-500'
                          : isCancelled
                            ? isLight
                              ? 'bg-slate-100/90 border-slate-200 text-slate-500 line-through opacity-75'
                              : 'bg-zinc-900/80 border-zinc-700/50 text-zinc-500 line-through opacity-65'
                            : isLight
                              ? 'bg-teal-50/95 border-teal-300 text-teal-950 hover:border-teal-500'
                              : 'bg-teal-950/40 border-teal-700/60 text-teal-100 hover:border-teal-500';

                        const dotColor = isCompleted ? 'bg-emerald-500' : isCancelled ? 'bg-rose-500' : 'bg-teal-500';

                        return (
                          <div
                            key={booking.id}
                            onClick={() => setInspectedBooking(booking)}
                            style={{
                              top: `${topPx}px`,
                              height: `${heightPx}px`,
                              left: '4px',
                              right: '4px'
                            }}
                            className={`absolute z-10 rounded-xl transition-all cursor-pointer border shadow-2xs hover:shadow-md hover:scale-[1.01] overflow-hidden group select-none ${cardTheme} ${
                              isMini 
                                ? 'px-2 py-1 flex items-center justify-between gap-1' 
                                : isCompact 
                                  ? 'p-2 flex flex-col justify-between' 
                                  : 'p-2.5 flex flex-col justify-between'
                            }`}
                            title={`${booking.time} - ${endTimeStr}: ${booking.clientName} (${booking.serviceName}) - Clique para ver detalhes`}
                          >
                            {isMini ? (
                              /* MINI SLOT (< 50px, e.g. 30-35 min): Single clean line with zero wrap */
                              <>
                                <div className="flex items-center gap-1.5 min-w-0 truncate">
                                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                                  <span className="font-mono text-[10px] font-extrabold tracking-tight shrink-0">
                                    {booking.time}
                                  </span>
                                  <span className="font-bold text-xs truncate">
                                    {booking.clientName}
                                  </span>
                                  <span className="text-[10px] opacity-75 truncate hidden sm:inline">
                                    • {booking.serviceName}
                                  </span>
                                </div>
                                <span className="font-mono font-bold text-[10px] shrink-0">
                                  R$ {booking.servicePrice}
                                </span>
                              </>
                            ) : isCompact ? (
                              /* COMPACT SLOT (50px to 75px, e.g. 40-50 min): 2 crisp rows with zero overflow */
                              <>
                                <div className="flex items-center justify-between gap-1 min-w-0">
                                  <div className="flex items-center gap-1.5 truncate min-w-0">
                                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                                    <span className="font-mono text-[10px] font-extrabold tracking-tight shrink-0">
                                      {booking.time} - {endTimeStr}
                                    </span>
                                    <span className="font-bold text-xs truncate">
                                      {booking.clientName}
                                    </span>
                                  </div>
                                  <span className="font-mono font-bold text-[10px] shrink-0">
                                    R$ {booking.servicePrice}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between gap-1 text-[10px] opacity-80 min-w-0">
                                  <span className="truncate font-medium">
                                    {booking.serviceName}
                                  </span>
                                  <span className="text-[9px] shrink-0 font-mono">
                                    {booking.serviceDuration}
                                  </span>
                                </div>
                              </>
                            ) : (
                              /* STANDARD / TALL SLOT (>= 76px, e.g. 60+ min combos): 3 rich rows with quick actions */
                              <>
                                <div className="flex items-center justify-between gap-1">
                                  <div className="flex items-center gap-1.5 truncate">
                                    <span className="font-mono text-[10px] font-extrabold tracking-tight">
                                      {booking.time} - {endTimeStr}
                                    </span>
                                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                                  </div>

                                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onOpenWhatsApp(booking);
                                      }}
                                      className="p-1 rounded bg-white dark:bg-zinc-800 text-emerald-600 hover:bg-emerald-50 shadow-2xs cursor-pointer"
                                      title="WhatsApp do Cliente"
                                    >
                                      <MessageCircle className="w-3 h-3" />
                                    </button>

                                    {isConfirmed && (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onUpdateBookingStatus(booking.id, 'completed');
                                        }}
                                        className="p-1 rounded bg-white dark:bg-zinc-800 text-teal-600 hover:bg-teal-50 shadow-2xs cursor-pointer"
                                        title="Concluir Atendimento"
                                      >
                                        <Check className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>
                                </div>

                                <div className="truncate my-auto">
                                  <div className="font-bold text-xs truncate leading-tight">
                                    {booking.clientName}
                                  </div>
                                  <div className="text-[10px] font-medium opacity-80 truncate">
                                    {booking.serviceName}
                                  </div>
                                </div>

                                <div className="flex items-center justify-between text-[10px] font-mono pt-1 border-t border-black/5 dark:border-white/5">
                                  <span className="font-bold">
                                    R$ {booking.servicePrice},00
                                  </span>
                                  <span className="opacity-75 font-sans text-[9px]">
                                    {booking.serviceDuration}
                                  </span>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* ====================================================== */
          /* 4B. WEEKLY VIEW: 7 DAYS (MON TO SUN)                   */
          /* ====================================================== */
          <div className="min-w-[750px] md:min-w-full">
            {/* Week Header */}
            <div className={`sticky top-0 z-30 flex border-b backdrop-blur-md ${
              isLight ? 'bg-white/95 border-slate-200/90' : 'bg-[#111726]/95 border-zinc-800'
            }`}>
              {/* Corner: Time column header */}
              <div className={`w-16 sm:w-20 shrink-0 p-3 flex flex-col justify-center items-center border-r text-center ${
                isLight ? 'border-slate-100 bg-slate-50/60 text-slate-400' : 'border-zinc-800 bg-zinc-900/60 text-zinc-500'
              }`}>
                <Clock className="w-3.5 h-3.5 text-teal-600 mb-0.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">Horário</span>
              </div>

              {/* 7 Day Column Headers */}
              <div className="flex-1 grid grid-cols-7 divide-x divide-slate-100 dark:divide-zinc-800">
                {currentWeekDates.map((dayDateStr) => {
                  const [y, m, d] = dayDateStr.split('-').map(Number);
                  const dateObj = new Date(y, m - 1, d, 12, 0, 0);
                  const dayName = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(dateObj);
                  const isDayToday = dayDateStr === todayStr;
                  const dayBookings = weekDisplayBookings.filter(b => b.date === dayDateStr);

                  return (
                    <div
                      key={dayDateStr}
                      onClick={() => {
                        setSelectedDate(dayDateStr);
                        setViewMode('day-barbers');
                      }}
                      className={`p-2 sm:p-3 text-center cursor-pointer transition-colors ${
                        isDayToday 
                          ? isLight ? 'bg-teal-50/60' : 'bg-teal-950/20' 
                          : isLight ? 'hover:bg-slate-50' : 'hover:bg-zinc-800/40'
                      }`}
                      title="Clique para abrir visão detalhada por barbeiro neste dia"
                    >
                      <span className={`text-[11px] uppercase font-bold block ${
                        isDayToday ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400 dark:text-zinc-500'
                      }`}>
                        {dayName.replace('.', '')}
                      </span>
                      <div className="flex items-center justify-center my-0.5">
                        <span className={`w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold text-xs ${
                          isDayToday 
                            ? 'bg-teal-600 text-white shadow-2xs' 
                            : isLight ? 'text-slate-900' : 'text-white'
                        }`}>
                          {d}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 block">
                        {dayBookings.length} {dayBookings.length === 1 ? 'hr' : 'hrs'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Week Grid Body */}
            <div className="relative flex">
              {/* Left Time Axis */}
              <div className={`w-16 sm:w-20 shrink-0 border-r relative select-none ${
                isLight ? 'border-slate-100 bg-slate-50/20' : 'border-zinc-800 bg-zinc-900/20'
              }`}>
                {HOURS_LIST.map((hour) => (
                  <div
                    key={hour}
                    style={{ height: `${HOUR_HEIGHT}px` }}
                    className="relative flex items-start justify-center pt-1"
                  >
                    <span className={`text-[11px] font-mono font-semibold tracking-tight ${
                      isLight ? 'text-slate-500' : 'text-zinc-500'
                    }`}>
                      {String(hour).padStart(2, '0')}:00
                    </span>
                  </div>
                ))}
              </div>

              {/* 7 Days Grid Area */}
              <div className="flex-1 grid grid-cols-7 divide-x divide-slate-100 dark:divide-zinc-800 relative">
                {/* Horizontal Grid lines */}
                <div className="absolute inset-0 pointer-events-none">
                  {HOURS_LIST.map((_, idx) => (
                    <div
                      key={idx}
                      style={{ top: `${idx * HOUR_HEIGHT}px` }}
                      className={`absolute w-full border-t ${
                        isLight ? 'border-slate-100' : 'border-zinc-800/80'
                      }`}
                    />
                  ))}
                </div>

                {/* 7 Columns for Days */}
                {currentWeekDates.map(dayDateStr => {
                  const dayBookings = weekDisplayBookings.filter(b => b.date === dayDateStr);

                  return (
                    <div
                      key={dayDateStr}
                      className="relative min-w-[90px]"
                      style={{ height: `${TOTAL_HOURS * HOUR_HEIGHT}px` }}
                    >
                      {/* Empty slots hover for quick adding */}
                      {HOURS_LIST.slice(0, TOTAL_HOURS).map(hour => {
                        const hourStr = String(hour).padStart(2, '0');
                        return (
                          <div
                            key={hour}
                            onClick={() => onQuickAddBooking(staffBarbers[0]?.id, `${hourStr}:00`, dayDateStr)}
                            style={{
                              top: `${(hour - START_HOUR) * HOUR_HEIGHT}px`,
                              height: `${HOUR_HEIGHT}px`
                            }}
                            className="absolute inset-x-0 group cursor-pointer hover:bg-teal-500/5 transition-colors z-0 flex items-center justify-center"
                            title={`Agendar neste dia às ${hourStr}:00`}
                          >
                            <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[9px] font-bold text-teal-600 bg-white dark:bg-zinc-800 px-1.5 py-0.5 rounded shadow-2xs border border-teal-200">
                              + {hourStr}:00
                            </span>
                          </div>
                        );
                      })}

                      {/* Day Bookings */}
                      {dayBookings.map(booking => {
                        const [bHourStr, bMinStr] = (booking.time || '09:00').split(':');
                        const bHour = parseInt(bHourStr, 10);
                        const bMin = parseInt(bMinStr, 10);
                        const startMinutes = (bHour - START_HOUR) * 60 + bMin;
                        const durationMin = parseDurationMinutes(booking.serviceDuration);
                        const topPx = (startMinutes / 60) * HOUR_HEIGHT;
                        const heightPx = Math.max((durationMin / 60) * HOUR_HEIGHT, 38);
                        const isWeekCompact = heightPx < 52;

                        return (
                          <div
                            key={booking.id}
                            onClick={() => setInspectedBooking(booking)}
                            style={{
                              top: `${topPx}px`,
                              height: `${heightPx}px`,
                              left: '2px',
                              right: '2px'
                            }}
                            className={`absolute z-10 rounded-lg p-1.5 transition-all cursor-pointer border shadow-2xs hover:shadow-md flex flex-col justify-between overflow-hidden text-[10px] leading-tight select-none ${
                              booking.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-900 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700'
                                : booking.status === 'cancelled'
                                  ? 'bg-slate-100 text-slate-500 border-slate-200 line-through dark:bg-zinc-900 dark:text-zinc-500'
                                  : 'bg-teal-50 text-teal-950 border-teal-300 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-700'
                            }`}
                            title={`${booking.time} - ${booking.clientName}: ${booking.serviceName} (Clique para detalhes)`}
                          >
                            <div className="font-mono font-bold truncate flex items-center gap-1">
                              <span className={`w-1 h-1 rounded-full shrink-0 ${
                                booking.status === 'completed' ? 'bg-emerald-500' : booking.status === 'cancelled' ? 'bg-rose-500' : 'bg-teal-500'
                              }`} />
                              <span className="truncate">{booking.time} {booking.clientName}</span>
                            </div>
                            {!isWeekCompact && (
                              <div className="truncate opacity-80 text-[9px] font-medium">
                                {booking.serviceName}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* 5. MODAL: DETALHES DO AGENDAMENTO (Card Click Popover)   */}
      {/* ======================================================== */}
      {inspectedBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className={`rounded-3xl max-w-md w-full p-6 shadow-2xl border transition-all space-y-5 ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#141A2D] border-zinc-700 text-white'
          }`}>
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-1.5 ${
                  inspectedBooking.status === 'completed'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : inspectedBooking.status === 'cancelled'
                      ? 'bg-rose-100 text-rose-800 border border-rose-300'
                      : 'bg-teal-100 text-teal-800 border border-teal-300'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    inspectedBooking.status === 'completed' ? 'bg-emerald-600' : inspectedBooking.status === 'cancelled' ? 'bg-rose-600' : 'bg-teal-600'
                  }`}></span>
                  {inspectedBooking.status === 'completed' ? 'Atendimento Concluído' : inspectedBooking.status === 'cancelled' ? 'Cancelado' : 'Agendamento Confirmado'}
                </span>
                <h3 className={`text-lg font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {inspectedBooking.clientName}
                </h3>
              </div>
              <button
                onClick={() => setInspectedBooking(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Details Grid */}
            <div className="space-y-3 text-xs divide-y divide-slate-100 dark:divide-zinc-800">
              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500 dark:text-zinc-400">Serviço:</span>
                <span className="font-bold text-right">{inspectedBooking.serviceName} ({inspectedBooking.serviceDuration})</span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500 dark:text-zinc-400">Barbeiro Designado:</span>
                <span className="font-bold text-teal-600">{inspectedBooking.barberName}</span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500 dark:text-zinc-400">Data & Horário:</span>
                <span className="font-mono font-bold">
                  {inspectedBooking.date} às {inspectedBooking.time}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500 dark:text-zinc-400">Valor do Corte:</span>
                <span className="font-mono font-bold text-sm text-emerald-600 dark:text-emerald-400">
                  R$ {inspectedBooking.servicePrice},00
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500 dark:text-zinc-400">Telefone / WhatsApp:</span>
                <span className="font-mono font-semibold">{inspectedBooking.clientPhone}</span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500 dark:text-zinc-400">Forma de Pagamento:</span>
                <span className="uppercase font-semibold tracking-wider text-[11px]">
                  {inspectedBooking.paymentMethod === 'pix' ? '💠 Pix Instantâneo' : inspectedBooking.paymentMethod === 'card' ? '💳 Cartão de Crédito/Débito' : '💵 Pagamento Presencial'}
                </span>
              </div>
            </div>

            {/* Status Change Action Buttons */}
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => {
                  onOpenWhatsApp(inspectedBooking);
                }}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Conversar no WhatsApp com {inspectedBooking.clientName.split(' ')[0]}</span>
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {inspectedBooking.status !== 'completed' && (
                  <button
                    onClick={() => {
                      onUpdateBookingStatus(inspectedBooking.id, 'completed');
                      setInspectedBooking({ ...inspectedBooking, status: 'completed' });
                    }}
                    className="py-2 px-3 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-500 transition-colors shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Concluir Corte</span>
                  </button>
                )}

                {inspectedBooking.status !== 'confirmed' && (
                  <button
                    onClick={() => {
                      onUpdateBookingStatus(inspectedBooking.id, 'confirmed');
                      setInspectedBooking({ ...inspectedBooking, status: 'confirmed' });
                    }}
                    className="py-2 px-3 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-200 transition-colors shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Reabrir / Confirmar</span>
                  </button>
                )}

                {inspectedBooking.status !== 'cancelled' && (
                  <button
                    onClick={() => {
                      onUpdateBookingStatus(inspectedBooking.id, 'cancelled');
                      setInspectedBooking({ ...inspectedBooking, status: 'cancelled' });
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
