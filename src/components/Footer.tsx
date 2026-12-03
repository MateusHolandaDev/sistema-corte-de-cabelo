import React from 'react';
import { Scissors, ArrowUp, AlertCircle, LayoutDashboard } from 'lucide-react';
import { defaultBarbershopData } from '../data/barbershop-data';
import { WhatsAppIcon } from './icons/WhatsAppIcon';

interface FooterProps {
  onNavigate404?: () => void;
  onNavigateAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate404, onNavigateAdmin }) => {
  const data = defaultBarbershopData;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#070709] border-t border-zinc-800 pt-16 pb-12 text-zinc-400 text-xs">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-zinc-800">
          
          {/* Brand Info */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-sm bg-gradient-to-br from-zinc-400 to-zinc-700 p-[1px]">
                <div className="w-full h-full bg-[#0E1013] flex items-center justify-center">
                  <Scissors className="w-4 h-4 text-white" />
                </div>
              </div>
              <span className="font-cinzel text-xl font-black tracking-[0.2em] text-white">
                {data.name}
              </span>
            </div>
            
            <p className="text-zinc-400 text-xs leading-relaxed max-w-sm">
              {data.subheadline}
            </p>

            {/* Social Links with Official WhatsApp Icon */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href={`https://wa.me/${data.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-[#14161C] border border-[#25D366]/40 hover:border-[#25D366] text-[#25D366] flex items-center justify-center transition-colors"
                aria-label="WhatsApp Oficial"
                title="Abrir WhatsApp Oficial"
              >
                <WhatsAppIcon className="w-4 h-4 fill-[#25D366]" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3">
            <span className="font-cinzel text-sm font-bold text-white block uppercase tracking-wider">
              Navegação
            </span>
            <ul className="space-y-2">
              <li><a href="#diferenciais" className="hover:text-white transition-colors">Diferenciais</a></li>
              <li><a href="#sobre" className="hover:text-white transition-colors">Sobre Nós</a></li>
              <li><a href="#servicos" className="hover:text-white transition-colors">Serviços & Preços</a></li>
              <li><a href="#galeria" className="hover:text-white transition-colors">Galeria</a></li>
              <li><a href="#localizacao" className="hover:text-white transition-colors">Onde Estamos</a></li>
              <li><a href="#agendamento" className="text-white font-semibold hover:underline">Agendamento Online</a></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="md:col-span-4 space-y-3">
            <span className="font-cinzel text-sm font-bold text-white block uppercase tracking-wider">
              Endereço & Atendimento
            </span>
            <p className="text-zinc-300">
              {data.address.street}, {data.address.neighborhood} <br />
              {data.address.city} - {data.address.state}
            </p>
            <p className="text-zinc-400">
              Telefone / WhatsApp: <span className="text-white font-medium">{data.phone}</span>
            </p>
            <p className="text-zinc-400">
              {data.hours[0].days}: {data.hours[0].time}
            </p>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-zinc-500 text-[11px]">
          <div>
            © {new Date().getFullYear()} {data.name}. Todos os direitos reservados.
          </div>

          <div className="flex items-center gap-6">
            {onNavigateAdmin && (
              <button
                onClick={onNavigateAdmin}
                className="text-amber-500 hover:text-amber-400 font-medium transition-colors flex items-center gap-1.5 cursor-pointer bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/20"
                title="Acessar o Painel de Gerenciamento do Dono da Barbearia"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Painel do Dono</span>
              </button>
            )}
            {onNavigate404 && (
              <button
                onClick={onNavigate404}
                className="text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1 cursor-pointer"
                title="Visualizar template da página 404"
              >
                <AlertCircle className="w-3 h-3" />
                <span>Simular Erro 404</span>
              </button>
            )}
            <span className="text-zinc-500 hidden sm:inline">
              Plataforma para Barbearias
            </span>
            <button
              onClick={scrollToTop}
              className="p-2 rounded-sm bg-[#14161C] hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 transition-all cursor-pointer"
              title="Voltar ao topo"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
