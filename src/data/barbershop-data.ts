// Template Universal para o SaaS Multi-tenant de Barbearias
// Este objeto representa os dados padrão (defaults) gerados automaticamente
// quando um novo dono de barbearia se cadastra no seu sistema SaaS.

export interface ServiceItem {
  id: string;
  name: string;
  category: 'cabelo' | 'barba' | 'combo' | 'acabamento';
  duration: string;
  description: string;
  price: number;
  popular?: boolean;
}

export interface BarbershopTenantConfig {
  name: string;
  tagline: string;
  subheadline: string;
  phone: string;
  whatsappNumber: string;
  address: {
    street: string;
    neighborhood: string;
    city: string;
    state: string;
    googleMapsUrl: string;
    wazeUrl: string;
  };
  hours: {
    days: string;
    time: string;
  }[];
  services: ServiceItem[];
  about: {
    tagline: string;
    headline: string;
    paragraph1: string;
    paragraph2: string;
    bullets: string[];
    image: string;
  };
  features: {
    title: string;
    description: string;
    icon: 'Scissors' | 'Clock' | 'Shield';
  }[];
  googleRating: {
    score: string;
    totalReviewsText: string;
  };
}

export const defaultBarbershopData: BarbershopTenantConfig = {
  name: "Barbearia Modelo",
  tagline: "Corte, Barba & Estilo",
  subheadline: "Cortes modernos e clássicos, barba alinhada e atendimento profissional com horário agendado para o seu conforto.",
  phone: "(11) 99999-8888",
  whatsappNumber: "5511999998888",
  address: {
    street: "Rua Principal, 100",
    neighborhood: "Centro",
    city: "Sua Cidade",
    state: "SP",
    googleMapsUrl: "https://maps.google.com",
    wazeUrl: "https://waze.com"
  },
  hours: [
    { days: "Segunda a Sexta", time: "09:00 - 20:00" },
    { days: "Sábado", time: "08:30 - 19:00" },
    { days: "Domingo e Feriados", time: "Consulte horários" }
  ],
  features: [
    {
      title: "Profissionais Qualificados",
      description: "Cortes atuais, degradê e alinhamento de barba feitos com atenção aos detalhes e ao seu estilo.",
      icon: "Scissors"
    },
    {
      title: "Atendimento Pontual",
      description: "Agendamento rápido para você ser atendido sem filas e sem perda de tempo.",
      icon: "Clock"
    },
    {
      title: "Ambiente Confortável",
      description: "Espaço limpo, agradável e equipado para você relaxar e cuidar do seu visual com tranquilidade.",
      icon: "Shield"
    }
  ],
  about: {
    tagline: "Tradição & Cuidado Masculino",
    headline: "O corte ideal para valorizar o seu estilo",
    paragraph1: "Nossa barbearia é dedicada a oferecer o melhor atendimento para o homem que valoriza sua apresentação pessoal. Unimos técnicas tradicionais e as últimas tendências para entregar um resultado impecável.",
    paragraph2: "Trabalhamos com agendamento prioritário, garantindo que seu atendimento seja pontual, confortável e com produtos de excelente qualidade.",
    bullets: [
      "Cortes na tesoura, máquina e degradê/fade",
      "Barba tradicional com toalha aquecida",
      "Produtos de qualidade para barba e cabelo",
      "Agendamento prático direto pelo WhatsApp"
    ],
    image: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80"
  },
  services: [
    {
      id: "corte-cabelo",
      name: "Corte de Cabelo Masculino",
      category: "cabelo",
      duration: "40 min",
      description: "Corte completo (tesoura, máquina ou degradê/fade) com lavagem e finalização com pomada.",
      price: 50,
      popular: true
    },
    {
      id: "barba-completa",
      name: "Barba Tradicional / Modelada",
      category: "barba",
      duration: "35 min",
      description: "Desenho da barba com navalha descartável, toalha quente e pós-barba hidratante.",
      price: 45,
      popular: true
    },
    {
      id: "combo-corte-barba",
      name: "Combo Completo (Cabelo + Barba)",
      category: "combo",
      duration: "70 min",
      description: "O serviço completo para renovar o visual: corte de cabelo alinhado e barba modelada.",
      price: 85,
      popular: true
    },
    {
      id: "acabamento-pezinho",
      name: "Acabamento & Pezinho",
      category: "acabamento",
      duration: "20 min",
      description: "Alinhamento das linhas do contorno do cabelo, pescoço e costeletas.",
      price: 25
    },
    {
      id: "sobrancelha-navalha",
      name: "Sobrancelha na Navalha",
      category: "acabamento",
      duration: "15 min",
      description: "Limpeza e alinhamento sutil das sobrancelhas masculinas.",
      price: 20
    },
    {
      id: "lavagem-hidratacao",
      name: "Lavagem & Hidratação Capilar",
      category: "cabelo",
      duration: "25 min",
      description: "Higienização profunda dos fios com massagem e máscara hidratante.",
      price: 35
    }
  ],
  googleRating: {
    score: "4.9",
    totalReviewsText: "Avaliações no Google Maps"
  }
};
