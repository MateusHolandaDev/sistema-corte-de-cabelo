import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  defaultBarbershopData, 
  type BarbershopTenantConfig, 
  type ServiceItem 
} from '../data/barbershop-data';
import { type ThemePalette } from '../types/theme';

export interface BarberItem {
  id: string;
  name: string;
  role: string;
  photo: string;
  badge?: string;
  active: boolean;
}

export interface BookingRecord {
  id: string;
  clientName: string;
  clientPhone: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  serviceDuration: string;
  barberId: string;
  barberName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  paymentMethod: 'local' | 'pix' | 'card';
  status: 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

interface BarbershopContextType {
  config: BarbershopTenantConfig;
  barbers: BarberItem[];
  bookings: BookingRecord[];
  currentTheme: ThemePalette;
  setTheme: (theme: ThemePalette) => void;
  updateConfig: (newConfig: Partial<BarbershopTenantConfig>) => void;
  // Service management
  addService: (service: Omit<ServiceItem, 'id'>) => void;
  updateService: (id: string, service: Partial<ServiceItem>) => void;
  deleteService: (id: string) => void;
  // Barber management
  addBarber: (barber: Omit<BarberItem, 'id'>) => void;
  updateBarber: (id: string, barber: Partial<BarberItem>) => void;
  deleteBarber: (id: string) => void;
  // Booking management
  addBooking: (booking: Omit<BookingRecord, 'id' | 'createdAt' | 'status'>) => BookingRecord;
  updateBookingStatus: (id: string, status: BookingRecord['status']) => void;
  // Reset demo
  resetToDefaults: () => void;
}

const STORAGE_KEY = 'barbershop_saas_state_v3';

const initialBarbers: BarberItem[] = [
  { 
    id: 'any', 
    name: 'Primeiro Disponível', 
    role: 'Qualquer Barbeiro', 
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', 
    badge: 'Mais Rápido',
    active: true
  },
  { 
    id: 'barber-1', 
    name: 'Marcos Silva', 
    role: 'Especialista em Cortes & Fade', 
    photo: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=200&q=80', 
    badge: 'Top Avaliado',
    active: true
  },
  { 
    id: 'barber-2', 
    name: 'Gabriel Torres', 
    role: 'Mestre em Barba & Visagismo', 
    photo: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=200&q=80', 
    badge: 'Barboterapia',
    active: true
  }
];

// Seed realistic initial bookings for today
const getInitialBookings = (): BookingRecord[] => {
  const today = new Date().toISOString().split('T')[0];
  return [
    {
      id: 'BC-8491',
      clientName: 'Lucas Ferreira',
      clientPhone: '(11) 98765-4321',
      serviceId: 'corte-cabelo',
      serviceName: 'Corte de Cabelo Masculino',
      servicePrice: 50,
      serviceDuration: '40 min',
      barberId: 'barber-1',
      barberName: 'Marcos Silva',
      date: today,
      time: '09:00',
      paymentMethod: 'local',
      status: 'completed',
      createdAt: new Date().toISOString()
    },
    {
      id: 'BC-8492',
      clientName: 'Eduardo Ramos',
      clientPhone: '(11) 97654-3210',
      serviceId: 'combo-corte-barba',
      serviceName: 'Combo Completo (Cabelo + Barba)',
      servicePrice: 85,
      serviceDuration: '70 min',
      barberId: 'barber-2',
      barberName: 'Gabriel Torres',
      date: today,
      time: '10:30',
      paymentMethod: 'pix',
      status: 'confirmed',
      createdAt: new Date().toISOString()
    },
    {
      id: 'BC-8494',
      clientName: 'Bruno Alcântara',
      clientPhone: '(11) 99123-4567',
      serviceId: 'corte-fade',
      serviceName: 'Corte Degradê & Fade',
      servicePrice: 60,
      serviceDuration: '45 min',
      barberId: 'barber-1',
      barberName: 'Marcos Silva',
      date: today,
      time: '11:30',
      paymentMethod: 'card',
      status: 'confirmed',
      createdAt: new Date().toISOString()
    },
    {
      id: 'BC-8493',
      clientName: 'Felipe Santos',
      clientPhone: '(11) 99887-7665',
      serviceId: 'barba-completa',
      serviceName: 'Barba Tradicional / Modelada',
      servicePrice: 45,
      serviceDuration: '35 min',
      barberId: 'barber-1',
      barberName: 'Marcos Silva',
      date: today,
      time: '14:30',
      paymentMethod: 'card',
      status: 'confirmed',
      createdAt: new Date().toISOString()
    },
    {
      id: 'BC-8495',
      clientName: 'Rodrigo Mendes',
      clientPhone: '(11) 98234-5678',
      serviceId: 'barboterapia',
      serviceName: 'Barboterapia com Toalha Quente',
      servicePrice: 55,
      serviceDuration: '45 min',
      barberId: 'barber-2',
      barberName: 'Gabriel Torres',
      date: today,
      time: '15:00',
      paymentMethod: 'pix',
      status: 'confirmed',
      createdAt: new Date().toISOString()
    },
    {
      id: 'BC-8496',
      clientName: 'Thiago Silveira',
      clientPhone: '(11) 97345-6789',
      serviceId: 'corte-cabelo',
      serviceName: 'Corte Social Moderno',
      servicePrice: 50,
      serviceDuration: '40 min',
      barberId: 'barber-1',
      barberName: 'Marcos Silva',
      date: today,
      time: '17:00',
      paymentMethod: 'local',
      status: 'confirmed',
      createdAt: new Date().toISOString()
    },
    {
      id: 'BC-8497',
      clientName: 'Carlos Henrique',
      clientPhone: '(11) 96456-7890',
      serviceId: 'combo-corte-barba',
      serviceName: 'Acabamento & Barba Alinhada',
      servicePrice: 45,
      serviceDuration: '35 min',
      barberId: 'barber-2',
      barberName: 'Gabriel Torres',
      date: today,
      time: '18:15',
      paymentMethod: 'pix',
      status: 'confirmed',
      createdAt: new Date().toISOString()
    }
  ];
};

const BarbershopContext = createContext<BarbershopContextType | undefined>(undefined);

export const BarbershopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<BarbershopTenantConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_config');
      return saved ? JSON.parse(saved) : defaultBarbershopData;
    } catch {
      return defaultBarbershopData;
    }
  });

  const [barbers, setBarbers] = useState<BarberItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_barbers');
      return saved ? JSON.parse(saved) : initialBarbers;
    } catch {
      return initialBarbers;
    }
  });

  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_bookings');
      return saved ? JSON.parse(saved) : getInitialBookings();
    } catch {
      return getInitialBookings();
    }
  });

  const [currentTheme, setCurrentTheme] = useState<ThemePalette>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_theme');
      return (saved as ThemePalette) || 'champagne';
    } catch {
      return 'champagne';
    }
  });

  // Save changes to localStorage for continuous persistence
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY + '_config', JSON.stringify(config));
    } catch (e) {
      console.warn('Storage save error', e);
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY + '_barbers', JSON.stringify(barbers));
    } catch (e) {
      console.warn('Storage save error', e);
    }
  }, [barbers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY + '_bookings', JSON.stringify(bookings));
    } catch (e) {
      console.warn('Storage save error', e);
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY + '_theme', currentTheme);
    } catch (e) {
      console.warn('Storage save error', e);
    }
  }, [currentTheme]);

  const updateConfig = (newConfig: Partial<BarbershopTenantConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  };

  const addService = (newService: Omit<ServiceItem, 'id'>) => {
    const id = 'serv-' + Date.now().toString(36);
    setConfig(prev => ({
      ...prev,
      services: [...prev.services, { ...newService, id }]
    }));
  };

  const updateService = (id: string, updated: Partial<ServiceItem>) => {
    setConfig(prev => ({
      ...prev,
      services: prev.services.map(s => s.id === id ? { ...s, ...updated } : s)
    }));
  };

  const deleteService = (id: string) => {
    setConfig(prev => ({
      ...prev,
      services: prev.services.filter(s => s.id !== id)
    }));
  };

  const addBarber = (newBarber: Omit<BarberItem, 'id'>) => {
    const id = 'barber-' + Date.now().toString(36);
    setBarbers(prev => [...prev, { ...newBarber, id }]);
  };

  const updateBarber = (id: string, updated: Partial<BarberItem>) => {
    setBarbers(prev => prev.map(b => b.id === id ? { ...b, ...updated } : b));
  };

  const deleteBarber = (id: string) => {
    setBarbers(prev => prev.filter(b => b.id !== id));
  };

  const addBooking = (newBooking: Omit<BookingRecord, 'id' | 'createdAt' | 'status'>): BookingRecord => {
    const id = 'BC-' + Math.floor(1000 + Math.random() * 9000);
    const record: BookingRecord = {
      ...newBooking,
      id,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };
    setBookings(prev => [record, ...prev]);
    return record;
  };

  const updateBookingStatus = (id: string, status: BookingRecord['status']) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
  };

  const resetToDefaults = () => {
    setConfig(defaultBarbershopData);
    setBarbers(initialBarbers);
    setBookings(getInitialBookings());
    setCurrentTheme('champagne');
    localStorage.removeItem(STORAGE_KEY + '_config');
    localStorage.removeItem(STORAGE_KEY + '_barbers');
    localStorage.removeItem(STORAGE_KEY + '_bookings');
    localStorage.removeItem(STORAGE_KEY + '_theme');
  };

  return (
    <BarbershopContext.Provider value={{
      config,
      barbers,
      bookings,
      currentTheme,
      setTheme: setCurrentTheme,
      updateConfig,
      addService,
      updateService,
      deleteService,
      addBarber,
      updateBarber,
      deleteBarber,
      addBooking,
      updateBookingStatus,
      resetToDefaults
    }}>
      {children}
    </BarbershopContext.Provider>
  );
};

export const useBarbershop = () => {
  const context = useContext(BarbershopContext);
  if (!context) {
    throw new Error('useBarbershop must be used within a BarbershopProvider');
  }
  return context;
};
