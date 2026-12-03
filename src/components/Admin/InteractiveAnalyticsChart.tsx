import React, { useState, useRef, useMemo } from 'react';
import { ChevronDown, Calendar } from 'lucide-react';

export type TimePeriod = 'year' | 'month' | 'week' | 'today';

interface ChartPoint {
  label: string;
  subLabel?: string;
  revenue: number;
  bookings: number;
  highlight?: string;
}

interface InteractiveAnalyticsChartProps {
  isLight: boolean;
}

const PERIOD_DATA: Record<TimePeriod, {
  title: string;
  badge: string;
  points: ChartPoint[];
}> = {
  year: {
    title: 'Este Ano',
    badge: '12 Meses',
    points: [
      { label: 'Jan', subLabel: 'Janeiro', revenue: 3240, bookings: 78 },
      { label: 'Fev', subLabel: 'Fevereiro', revenue: 3850, bookings: 92 },
      { label: 'Mar', subLabel: 'Março', revenue: 4120, bookings: 98 },
      { label: 'Abr', subLabel: 'Abril', revenue: 3680, bookings: 85 },
      { label: 'Mai', subLabel: 'Maio', revenue: 4890, bookings: 115 },
      { label: 'Jun', subLabel: 'Junho', revenue: 5210, bookings: 128 },
      { label: 'Jul', subLabel: 'Julho', revenue: 5840, bookings: 142, highlight: 'Pico de Julho' },
      { label: 'Ago', subLabel: 'Agosto', revenue: 4920, bookings: 118 },
      { label: 'Set', subLabel: 'Setembro', revenue: 4350, bookings: 102 },
      { label: 'Out', subLabel: 'Outubro', revenue: 4780, bookings: 112 },
      { label: 'Nov', subLabel: 'Novembro', revenue: 5120, bookings: 124 },
      { label: 'Dez', subLabel: 'Dezembro', revenue: 6450, bookings: 158, highlight: 'Fim de Ano' },
    ]
  },
  month: {
    title: 'Este Mês',
    badge: '4 Semanas',
    points: [
      { label: 'Sem 1', subLabel: 'Dias 1 a 7', revenue: 1280, bookings: 32 },
      { label: 'Sem 2', subLabel: 'Dias 8 a 14', revenue: 1490, bookings: 39 },
      { label: 'Sem 3', subLabel: 'Dias 15 a 21', revenue: 1720, bookings: 46, highlight: 'Pico Quinzenal' },
      { label: 'Sem 4', subLabel: 'Dias 22 a 31', revenue: 1530, bookings: 38 },
    ]
  },
  week: {
    title: 'Esta Semana',
    badge: 'Últimos 7 dias',
    points: [
      { label: 'Seg', subLabel: 'Segunda-feira', revenue: 240, bookings: 6 },
      { label: 'Ter', subLabel: 'Terça-feira', revenue: 380, bookings: 9 },
      { label: 'Qua', subLabel: 'Quarta-feira', revenue: 490, bookings: 12 },
      { label: 'Qui', subLabel: 'Quinta-feira', revenue: 620, bookings: 15 },
      { label: 'Sex', subLabel: 'Sexta-feira', revenue: 980, bookings: 24 },
      { label: 'Sáb', subLabel: 'Sábado', revenue: 1340, bookings: 32, highlight: 'Dia Mais Movimentado' },
      { label: 'Dom', subLabel: 'Domingo', revenue: 420, bookings: 9 },
    ]
  },
  today: {
    title: 'Hoje',
    badge: 'Tempo Real',
    points: [
      { label: '08h', subLabel: '08:00 - 10:00', revenue: 90, bookings: 2 },
      { label: '10h', subLabel: '10:00 - 12:00', revenue: 180, bookings: 4 },
      { label: '12h', subLabel: '12:00 - 14:00', revenue: 225, bookings: 5 },
      { label: '14h', subLabel: '14:00 - 16:00', revenue: 315, bookings: 7, highlight: 'Pico da Tarde' },
      { label: '16h', subLabel: '16:00 - 18:00', revenue: 270, bookings: 6 },
      { label: '18h', subLabel: '18:00 - 20:00', revenue: 360, bookings: 8, highlight: 'Horário Nobre' },
      { label: '20h', subLabel: '20:00 - 21:00', revenue: 135, bookings: 3 },
    ]
  }
};

// Catmull-Rom to Cubic Bezier spline generator
function generateSplinePath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = i > 0 ? points[i - 1] : points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = i < points.length - 2 ? points[i + 2] : p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return path;
}

function generateAreaPath(points: { x: number; y: number }[], bottomY: number): string {
  if (points.length < 2) return '';
  const line = generateSplinePath(points);
  const first = points[0];
  const last = points[points.length - 1];
  return `${line} L ${last.x.toFixed(1)} ${bottomY} L ${first.x.toFixed(1)} ${bottomY} Z`;
}

export const InteractiveAnalyticsChart: React.FC<InteractiveAnalyticsChartProps> = ({ isLight }) => {
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('year');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showRevenue, setShowRevenue] = useState(true);
  const [showBookings, setShowBookings] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);

  const currentDataset = PERIOD_DATA[selectedPeriod];
  const points = currentDataset.points;

  // Active hover/scrub index: default to the peak or middle point
  const defaultIndex = useMemo(() => {
    let maxIdx = 0;
    let maxVal = -1;
    points.forEach((p, i) => {
      if (p.revenue > maxVal) {
        maxVal = p.revenue;
        maxIdx = i;
      }
    });
    return maxIdx;
  }, [points]);

  const [activeIndex, setActiveIndex] = useState<number>(defaultIndex);

  // Synchronize default point whenever period changes
  React.useEffect(() => {
    setActiveIndex(defaultIndex);
  }, [defaultIndex]);

  // Compute aggregate statistics for period
  const totalRevenue = useMemo(() => points.reduce((acc, p) => acc + p.revenue, 0), [points]);
  const totalBookings = useMemo(() => points.reduce((acc, p) => acc + p.bookings, 0), [points]);
  const avgTicket = totalBookings > 0 ? totalRevenue / totalBookings : 0;

  // Dynamic container dimensions to guarantee 100% pixel-perfect edge-to-edge coverage
  const [dimensions, setDimensions] = useState({ width: 700, height: 180 });

  React.useEffect(() => {
    if (!containerRef.current) return;
    const updateSize = () => {
      if (containerRef.current) {
        const w = containerRef.current.clientWidth;
        const h = containerRef.current.clientHeight;
        if (w > 0 && h > 0) {
          setDimensions({ width: w, height: h });
        }
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // SVG Chart Geometry - Edge to Edge coverage with balanced pill centering
  const svgWidth = dimensions.width;
  const svgHeight = dimensions.height;
  const paddingTop = 44;
  const paddingBottom = 28;
  const paddingX = 20; // Balanced margin so Jan and Dez center comfortably over their pills
  const plotWidth = Math.max(10, svgWidth - 2 * paddingX);

  const plotHeight = svgHeight - paddingTop - paddingBottom;
  const bottomY = svgHeight - paddingBottom;

  // Max values for scale
  const maxRevenue = Math.max(...points.map(p => p.revenue)) * 1.15;
  const minRevenue = 0;

  const maxBookings = Math.max(...points.map(p => p.bookings)) * 1.25;
  const minBookings = 0;

  // Map points to SVG coordinates (centered on each label from paddingX to svgWidth - paddingX)
  const revenuePoints = useMemo(() => {
    return points.map((p, idx) => {
      const x = paddingX + (idx / (points.length - 1)) * plotWidth;
      const norm = (p.revenue - minRevenue) / (maxRevenue - minRevenue || 1);
      const y = bottomY - norm * plotHeight;
      return { x, y, data: p };
    });
  }, [points, maxRevenue, minRevenue, plotWidth, paddingX, plotHeight, bottomY]);

  const bookingsPoints = useMemo(() => {
    return points.map((p, idx) => {
      const x = paddingX + (idx / (points.length - 1)) * plotWidth;
      const norm = (p.bookings - minBookings) / (maxBookings - minBookings || 1);
      const y = bottomY - norm * plotHeight;
      return { x, y, data: p };
    });
  }, [points, maxBookings, minBookings, plotWidth, paddingX, plotHeight, bottomY]);

  // Extended curve points so the continuous wave and area fill reach 0 and svgWidth (100% full width)
  const extendedRevenuePoints = useMemo(() => {
    if (revenuePoints.length === 0) return [];
    const first = revenuePoints[0];
    const last = revenuePoints[revenuePoints.length - 1];
    return [
      { x: 0, y: first.y, data: first.data },
      ...revenuePoints,
      { x: svgWidth, y: last.y, data: last.data }
    ];
  }, [revenuePoints, svgWidth]);

  const extendedBookingsPoints = useMemo(() => {
    if (bookingsPoints.length === 0) return [];
    const first = bookingsPoints[0];
    const last = bookingsPoints[bookingsPoints.length - 1];
    return [
      { x: 0, y: first.y, data: first.data },
      ...bookingsPoints,
      { x: svgWidth, y: last.y, data: last.data }
    ];
  }, [bookingsPoints, svgWidth]);

  const revenuePath = useMemo(() => generateSplinePath(extendedRevenuePoints), [extendedRevenuePoints]);
  const revenueAreaPath = useMemo(() => generateAreaPath(extendedRevenuePoints, bottomY), [extendedRevenuePoints, bottomY]);
  const bookingsPath = useMemo(() => generateSplinePath(extendedBookingsPoints), [extendedBookingsPoints]);

  // Handle pointer scrub / drag across chart (100% edge-to-edge tracking)
  const handlePointerScrub = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relX = (clientX - rect.left) / rect.width;
    const clampedRelX = Math.max(0, Math.min(1, relX));
    const chartX = clampedRelX * svgWidth;

    let closestIndex = 0;
    let minDistance = Infinity;

    revenuePoints.forEach((pt, i) => {
      const dist = Math.abs(pt.x - chartX);
      if (dist < minDistance) {
        minDistance = dist;
        closestIndex = i;
      }
    });

    setActiveIndex(closestIndex);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    handlePointerScrub(e.clientX);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    handlePointerScrub(e.clientX);
  };

  const handlePointerLeave = () => {
    // Keep active point steady without flashing
  };

  const activePoint = points[activeIndex] || points[0];
  const activeRevPoint = revenuePoints[activeIndex] || revenuePoints[0];
  const activeBookPoint = bookingsPoints[activeIndex] || bookingsPoints[0];

  // Tooltip dynamic left percentage with boundary clamping and pixel-accurate arrow offset
  const rawPercent = (activeRevPoint.x / svgWidth) * 100;
  // Clamped between 22% and 78% so the ~210px min-width tooltip never clips past left/right borders
  const tooltipLeftPercent = Math.max(22, Math.min(78, rawPercent));
  const arrowPixelOffset = activeRevPoint.x - (tooltipLeftPercent / 100) * svgWidth;
  const clampedArrowOffsetPx = Math.max(-75, Math.min(75, arrowPixelOffset));

  // Smart Vertical Collision Avoidance (Flip when near the top)
  // A standard tooltip with padding and 3 metric rows is ~125px tall.
  // If the highest point is within 135px of the top, rendering above would overflow into the metrics bar above the chart.
  // When near the top, we flip the tooltip below the curve, where there is abundant open space!
  const minPointY = Math.min(activeRevPoint.y, activeBookPoint.y);
  const maxPointY = Math.max(activeRevPoint.y, activeBookPoint.y);
  const isNearTop = minPointY < 135;

  const tooltipTopPx = isNearTop ? maxPointY + 16 : minPointY - 12;
  const tooltipTransform = isNearTop ? 'translate(-50%, 0)' : 'translate(-50%, -100%)';

  return (
    <div 
      className={`p-5 sm:p-6 pb-8 sm:pb-9 rounded-2xl border relative transition-colors duration-300 ${
        isLight ? 'bg-white border-slate-100 shadow-xs' : 'bg-[#111726] border-zinc-800/80'
      }`}
    >
      {/* ======================================================== */}
      {/* HEADER: Title, Interactive Filters & Time Period Select */}
      {/* ======================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className={`font-bold text-base sm:text-lg tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Fluxo de Atendimentos & Faturamento
            </h3>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
              isLight ? 'bg-teal-50 text-teal-700 border border-teal-200/60' : 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
            }`}>
              Interativo
            </span>
          </div>

          {/* Metric Toggles & Legend */}
          <div className="flex items-center gap-4 text-xs mt-2 select-none flex-wrap">
            <button
              onClick={() => setShowRevenue(!showRevenue)}
              className={`flex items-center gap-1.5 transition-opacity cursor-pointer ${
                showRevenue ? 'opacity-100' : 'opacity-40'
              }`}
              title="Clique para ligar/desligar Faturamento"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500 inline-block shadow-xs"></span>
              <span className={`font-semibold ${isLight ? 'text-slate-700' : 'text-zinc-300'}`}>
                Faturamento (R$)
              </span>
            </button>

            <button
              onClick={() => setShowBookings(!showBookings)}
              className={`flex items-center gap-1.5 transition-opacity cursor-pointer ${
                showBookings ? 'opacity-100' : 'opacity-40'
              }`}
              title="Clique para ligar/desligar Agendamentos"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block shadow-xs"></span>
              <span className={`font-semibold ${isLight ? 'text-slate-700' : 'text-zinc-300'}`}>
                Agendamentos
              </span>
            </button>
          </div>
        </div>

        {/* Dynamic Period Dropdown ('Este Ano' / 'Este Mês' / 'Esta Semana' / 'Hoje') */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-2 transition-all cursor-pointer ${
              isLight 
                ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800 shadow-xs' 
                : 'bg-white/5 hover:bg-white/10 border-zinc-700 text-zinc-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-teal-600" />
            <span>{currentDataset.title}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Dropdown Menu Modal */}
          {dropdownOpen && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setDropdownOpen(false)} 
              />
              <div className={`absolute right-0 top-full mt-1.5 w-48 rounded-xl border shadow-xl z-50 py-1.5 animate-in fade-in zoom-in-95 duration-150 ${
                isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#182035] border-zinc-700 text-zinc-100'
              }`}>
                <div className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${isLight ? 'text-slate-400' : 'text-zinc-500'}`}>
                  Selecione o Período
                </div>

                {(['year', 'month', 'week', 'today'] as TimePeriod[]).map((periodKey) => {
                  const pData = PERIOD_DATA[periodKey];
                  const isSelected = selectedPeriod === periodKey;
                  return (
                    <button
                      key={periodKey}
                      onClick={() => {
                        setSelectedPeriod(periodKey);
                        setDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected 
                          ? isLight
                            ? 'bg-teal-50 text-teal-700 font-bold'
                            : 'bg-teal-500/20 text-teal-300 font-bold'
                          : isLight
                            ? 'hover:bg-slate-50 text-slate-700'
                            : 'hover:bg-white/5 text-zinc-300'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span>{pData.title}</span>
                        <span className={`text-[10px] font-normal ${isLight ? 'text-slate-400' : 'text-zinc-500'}`}>
                          {pData.badge}
                        </span>
                      </div>
                      {isSelected && (
                        <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* QUICK SUMMARY METRICS BAR FOR SELECTED PERIOD             */}
      {/* ======================================================== */}
      <div className={`grid grid-cols-3 gap-2 p-2.5 sm:p-3 rounded-xl mb-5 sm:mb-6 text-xs border ${
        isLight ? 'bg-slate-50/70 border-slate-100 text-slate-600' : 'bg-[#0E1424] border-zinc-800 text-zinc-400'
      }`}>
        <div>
          <span className="text-[10px] block font-medium">Total Período</span>
          <span className={`font-bold font-mono text-xs sm:text-sm whitespace-nowrap ${isLight ? 'text-slate-900' : 'text-white'}`}>
            R$ {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div>
          <span className="text-[10px] block font-medium">Atendimentos</span>
          <span className={`font-bold font-mono text-xs sm:text-sm whitespace-nowrap ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {totalBookings} cortes
          </span>
        </div>
        <div>
          <span className="text-[10px] block font-medium">Ticket Médio</span>
          <span className={`font-bold font-mono text-xs sm:text-sm whitespace-nowrap ${isLight ? 'text-slate-900' : 'text-white'}`}>
            R$ {avgTicket.toFixed(2)}
          </span>
        </div>
      </div>

      {/* ======================================================== */}
      {/* INTERACTIVE SVG CHART CANVAS (Larger, Spacious & Smooth)  */}
      {/* ======================================================== */}
      <div 
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerLeave={handlePointerLeave}
        className="relative h-72 sm:h-80 lg:h-88 w-full select-none touch-none cursor-crosshair"
      >
        {/* ======================================================== */}
        {/* DYNAMIC FLOATING TOOLTIP BADGE (Follows Mouse Scrub)     */}
        {/* ======================================================== */}
        <div 
          className="absolute z-20 pointer-events-none transition-all duration-75 ease-out"
          style={{
            left: `${tooltipLeftPercent}%`,
            top: `${tooltipTopPx}px`,
            transform: tooltipTransform,
          }}
        >
          <div className="bg-[#1E293B] text-white px-4 py-2.5 rounded-xl shadow-2xl border border-slate-700/80 text-left w-max min-w-[210px] max-w-sm backdrop-blur-md">
            {/* Header / Sublabel */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-700/60 pb-1.5 mb-2 whitespace-nowrap">
              <span className="text-[11px] font-bold text-white tracking-wide">
                {activePoint.subLabel || activePoint.label}
              </span>
              {activePoint.highlight && (
                <span className="text-[9px] font-semibold text-teal-400 bg-teal-500/15 border border-teal-500/30 px-1.5 py-0.5 rounded">
                  {activePoint.highlight}
                </span>
              )}
            </div>

            {/* Faturamento detail */}
            {showRevenue && (
              <div className="flex items-center justify-between gap-4 text-xs py-0.5 whitespace-nowrap">
                <span className="text-slate-300 flex items-center gap-1.5 shrink-0">
                  <span className="w-2 h-2 rounded-full bg-teal-400 inline-block shadow-xs"></span>
                  Faturamento:
                </span>
                <span className="font-mono font-bold text-teal-300 whitespace-nowrap shrink-0 text-right">
                  R$ {activePoint.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            )}

            {/* Agendamentos detail */}
            {showBookings && (
              <div className="flex items-center justify-between gap-4 text-xs py-0.5 whitespace-nowrap">
                <span className="text-slate-300 flex items-center gap-1.5 shrink-0">
                  <span className="w-2 h-2 rounded-full bg-blue-400 inline-block shadow-xs"></span>
                  Agendamentos:
                </span>
                <span className="font-mono font-bold text-blue-300 whitespace-nowrap shrink-0 text-right">
                  {activePoint.bookings} un
                </span>
              </div>
            )}

            {/* Ticket médio no ponto */}
            <div className="text-[10px] text-slate-400 mt-1.5 pt-1.5 border-t border-slate-700/40 flex items-center justify-between gap-3 whitespace-nowrap">
              <span className="shrink-0">Ticket Médio:</span>
              <span className="font-mono text-slate-300 whitespace-nowrap shrink-0 font-medium">
                R$ {(activePoint.revenue / (activePoint.bookings || 1)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            {/* Pointer arrow pointing accurately to data point */}
            {isNearTop ? (
              /* Arrow at top pointing UP to the dot above */
              <div 
                className="absolute -top-1.5 w-3 h-3 bg-[#1E293B] border-l border-t border-slate-700/80 rotate-45 shadow-2xs"
                style={{
                  left: `calc(50% + ${clampedArrowOffsetPx}px)`,
                  transform: 'translateX(-50%) rotate(45deg)'
                }}
              />
            ) : (
              /* Arrow at bottom pointing DOWN to the dot below */
              <div 
                className="absolute -bottom-1.5 w-3 h-3 bg-[#1E293B] border-r border-b border-slate-700/80 rotate-45 shadow-2xs"
                style={{
                  left: `calc(50% + ${clampedArrowOffsetPx}px)`,
                  transform: 'translateX(-50%) rotate(45deg)'
                }}
              />
            )}
          </div>
        </div>

        {/* ======================================================== */}
        {/* SVG DRAWING AREA                                         */}
        {/* ======================================================== */}
        <svg 
          viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
        >
          <defs>
            {/* Teal Gradient for Area Fill */}
            <linearGradient id="dynamicChartGradientTeal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0D9488" stopOpacity={isLight ? 0.28 : 0.4} />
              <stop offset="50%" stopColor="#0D9488" stopOpacity={isLight ? 0.12 : 0.15} />
              <stop offset="100%" stopColor="#0D9488" stopOpacity="0.0" />
            </linearGradient>

            {/* Blue Gradient for secondary area glow */}
            <linearGradient id="dynamicChartGradientBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
            </linearGradient>

            {/* Glow Filter for Active Scrub Point */}
            <filter id="glowEffect" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Grid lines (Subtle horizontal dashes from 0 to svgWidth) */}
          <line x1="0" y1={paddingTop} x2={svgWidth} y2={paddingTop} stroke={isLight ? '#F1F5F9' : '#1E293B'} strokeDasharray="4 4" strokeWidth="1" />
          <line x1="0" y1={paddingTop + plotHeight * 0.33} x2={svgWidth} y2={paddingTop + plotHeight * 0.33} stroke={isLight ? '#F1F5F9' : '#1E293B'} strokeDasharray="4 4" strokeWidth="1" />
          <line x1="0" y1={paddingTop + plotHeight * 0.66} x2={svgWidth} y2={paddingTop + plotHeight * 0.66} stroke={isLight ? '#F1F5F9' : '#1E293B'} strokeDasharray="4 4" strokeWidth="1" />
          <line x1="0" y1={bottomY} x2={svgWidth} y2={bottomY} stroke={isLight ? '#E2E8F0' : '#263147'} strokeWidth="1" />

          {/* Area Fill for Teal Revenue Curve */}
          {showRevenue && (
            <path
              d={revenueAreaPath}
              fill="url(#dynamicChartGradientTeal)"
              className="transition-all duration-300"
            />
          )}

          {/* Blue Line: Agendamentos */}
          {showBookings && (
            <path
              d={bookingsPath}
              fill="none"
              stroke="#3B82F6"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-300"
            />
          )}

          {/* Teal Line: Faturamento */}
          {showRevenue && (
            <path
              d={revenuePath}
              fill="none"
              stroke="#0D9488"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-300"
            />
          )}

          {/* Dynamic Vertical Crosshair Guide Line (Follows Mouse) */}
          <line
            x1={activeRevPoint.x}
            y1={paddingTop - 10}
            x2={activeRevPoint.x}
            y2={bottomY}
            stroke={isLight ? '#0D9488' : '#14B8A6'}
            strokeWidth="1.5"
            strokeDasharray="4 3"
            opacity="0.8"
            className="transition-all duration-75"
          />

          {/* Highlight Column Pillar on Hover */}
          <rect
            x={Math.max(0, activeRevPoint.x - (svgWidth / (points.length - 1)) * 0.45)}
            y={paddingTop}
            width={(svgWidth / (points.length - 1)) * 0.9}
            height={plotHeight}
            fill={isLight ? '#0D9488' : '#14B8A6'}
            fillOpacity="0.04"
            rx="6"
            className="transition-all duration-75 pointer-events-none"
          />

          {/* Static small point markers on curves */}
          {points.map((_, i) => (
            <g key={i}>
              {showRevenue && (
                <circle
                  cx={revenuePoints[i].x}
                  cy={revenuePoints[i].y}
                  r={i === activeIndex ? 6 : 2.5}
                  fill={i === activeIndex ? '#0D9488' : isLight ? '#CCFBF1' : '#0F766E'}
                  stroke={i === activeIndex ? '#FFFFFF' : '#0D9488'}
                  strokeWidth={i === activeIndex ? 2.5 : 1}
                  className="transition-all duration-150 cursor-pointer"
                  onClick={() => setActiveIndex(i)}
                />
              )}
              {showBookings && (
                <circle
                  cx={bookingsPoints[i].x}
                  cy={bookingsPoints[i].y}
                  r={i === activeIndex ? 5 : 2}
                  fill={i === activeIndex ? '#3B82F6' : isLight ? '#DBEAFE' : '#1D4ED8'}
                  stroke={i === activeIndex ? '#FFFFFF' : '#3B82F6'}
                  strokeWidth={i === activeIndex ? 2 : 1}
                  className="transition-all duration-150 cursor-pointer"
                  onClick={() => setActiveIndex(i)}
                />
              )}
            </g>
          ))}

        </svg>
      </div>

      {/* ======================================================== */}
      {/* X-AXIS LABELS (Dedicated Row with zero box-breaking)     */}
      {/* ======================================================== */}
      <div className="relative w-full h-8 mt-3 select-none">
        {points.map((p, idx) => {
          const ptX = revenuePoints[idx]?.x ?? (idx / (points.length - 1)) * svgWidth;
          const leftPercent = (ptX / svgWidth) * 100;
          const isSelected = idx === activeIndex;

          // Mobile UI/UX optimization for 12 months:
          // Milestone months are evenly spaced on mobile (Jan, Mar, Mai, Jul, Set, Dez),
          // intermediate months show on sm screens or when active/touched!
          const isMilestone = 
            selectedPeriod !== 'year' || 
            idx === 0 || 
            idx === 2 || 
            idx === 4 || 
            idx === 6 || 
            idx === 8 || 
            idx === points.length - 1;

          return (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              style={{
                left: `${leftPercent}%`,
                transform: 'translateX(-50%)'
              }}
              className={`absolute top-0 text-[10px] sm:text-[11px] transition-all cursor-pointer px-1.5 py-0.5 rounded-md whitespace-nowrap ${
                isSelected
                  ? isLight
                    ? 'text-teal-700 font-bold bg-teal-50 shadow-xs ring-1 ring-teal-500/30 z-20 scale-105'
                    : 'text-teal-300 font-bold bg-teal-500/20 ring-1 ring-teal-400/40 z-20 scale-105'
                  : isLight
                    ? `${isMilestone ? 'block' : 'hidden sm:block'} hover:text-slate-800 text-slate-400 font-medium`
                    : `${isMilestone ? 'block' : 'hidden sm:block'} hover:text-zinc-200 text-zinc-500 font-medium`
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
