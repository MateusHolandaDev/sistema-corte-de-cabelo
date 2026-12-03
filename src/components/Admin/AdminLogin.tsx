import React, { useState } from 'react';
import { Scissors, Lock, Mail, Eye, EyeOff, ArrowRight, ShieldCheck, ArrowLeft, AlertCircle } from 'lucide-react';
import { useBarbershop } from '../../context/BarbershopContext';
import { themes } from '../../types/theme';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onNavigateHome: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onLoginSuccess,
  onNavigateHome
}) => {
  const { config, currentTheme } = useBarbershop();
  const themeConfig = themes[currentTheme];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Load configured owner credentials from localStorage or fallback to standard demo accounts
  const getRegisteredCredentials = () => {
    try {
      const saved = localStorage.getItem('barbershop_owner_credentials');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.email && parsed.password) {
          return [parsed];
        }
      }
    } catch (e) {
      console.error(e);
    }

    // Default authorized owner accounts for this barbershop
    return [
      { email: 'dono@imperium.com', password: '123456' },
      { email: 'admin@imperium.com', password: 'admin' },
      { email: 'matheus@imperium.com', password: 'admin' }
    ];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setErrorMsg('Por favor, preencha o e-mail e a senha.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const registered = getRegisteredCredentials();
      const matchedUser = registered.find(
        acc => acc.email.toLowerCase() === cleanEmail && acc.password === cleanPassword
      );

      if (matchedUser) {
        // STRICT SUCCESS
        if (rememberMe) {
          localStorage.setItem('barbershop_owner_auth', 'true');
        } else {
          sessionStorage.setItem('barbershop_owner_auth', 'true');
        }
        setIsLoading(false);
        onLoginSuccess();
      } else {
        // STRICT FAILURE: BLOCK ACCESS
        setIsLoading(false);
        setErrorMsg('E-mail ou senha incorretos. Acesso restrito apenas ao proprietário cadastrado.');
      }
    }, 450);
  };

  const handleQuickDemoLogin = () => {
    setEmail('dono@imperium.com');
    setPassword('123456');
    setErrorMsg('');
    setIsLoading(true);

    setTimeout(() => {
      localStorage.setItem('barbershop_owner_auth', 'true');
      setIsLoading(false);
      onLoginSuccess();
    }, 400);
  };

  return (
    <div 
      className="admin-scope min-h-screen flex flex-col justify-between text-[#EDEDED] font-sans antialiased relative selection:bg-amber-500 selection:text-black"
      style={{ backgroundColor: '#07080A' }}
    >
      {/* Background Subtle Ambience */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-25"
        style={{
          background: `radial-gradient(circle at 50% 25%, ${themeConfig.accent}25 0%, transparent 60%)`
        }}
      />

      {/* Top Bar with Return Link */}
      <header className="relative z-10 max-w-7xl w-full mx-auto px-6 py-6 flex items-center justify-between">
        <button
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Site da Barbearia</span>
        </button>

        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Área Restrita do Dono</span>
        </div>
      </header>

      {/* Center Login Card */}
      <main className="relative z-10 max-w-md w-full mx-auto px-4 py-8">
        <div className="bg-[#121419]/95 backdrop-blur-md border border-zinc-800 rounded-sm p-7 sm:p-8 shadow-2xl shadow-black/80 space-y-6">
          
          {/* Logo & Brand Info */}
          <div className="text-center space-y-2">
            <div 
              className="w-14 h-14 mx-auto rounded-sm p-[1px] shadow-lg mb-3"
              style={{ background: `linear-gradient(135deg, ${themeConfig.accent}, #222)` }}
            >
              <div className="w-full h-full bg-[#0A0B0E] flex items-center justify-center">
                <Scissors className="w-7 h-7" style={{ color: themeConfig.accent }} />
              </div>
            </div>

            <span className="text-[10px] font-black uppercase tracking-[0.25em] block text-zinc-400">
              Painel do Dono da Barbearia
            </span>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              {config.name}
            </h1>
            <p className="text-xs text-zinc-400 max-w-xs mx-auto">
              Informe seu e-mail e senha cadastrados para acessar o gerenciamento de agenda, faturamento e equipe.
            </p>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3 rounded-sm bg-rose-950/80 border border-rose-600 text-rose-200 text-xs flex items-center gap-2 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span className="font-medium">{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                E-mail do Proprietário
              </label>
              <div className="relative">
                <div className={`absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none ${
                  errorMsg ? 'text-rose-400' : 'text-zinc-500'
                }`}>
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  placeholder="dono@imperium.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className={`w-full pl-9 pr-4 py-2.5 bg-[#0B0C0E] border rounded-sm text-sm text-white placeholder-zinc-500 focus:outline-none transition-colors ${
                    errorMsg 
                      ? 'border-rose-500 focus:border-rose-400 ring-1 ring-rose-500/30' 
                      : 'border-zinc-700/80 focus:border-amber-500'
                  }`}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                  Senha de Acesso
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-[11px] text-zinc-400 hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Esqueceu a senha?
                </button>
              </div>
              <div className="relative">
                <div className={`absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none ${
                  errorMsg ? 'text-rose-400' : 'text-zinc-500'
                }`}>
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className={`w-full pl-9 pr-10 py-2.5 bg-[#0B0C0E] border rounded-sm text-sm text-white placeholder-zinc-500 focus:outline-none transition-colors font-mono ${
                    errorMsg 
                      ? 'border-rose-500 focus:border-rose-400 ring-1 ring-rose-500/30' 
                      : 'border-zinc-700/80 focus:border-amber-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-white cursor-pointer"
                  title={showPassword ? "Ocultar senha" : "Ver senha"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-400 hover:text-zinc-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded-xs accent-amber-500 bg-zinc-900 border-zinc-700 cursor-pointer"
                />
                <span>Lembrar meu acesso neste dispositivo</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 px-4 rounded-sm text-xs font-bold uppercase tracking-wider text-black flex items-center justify-center gap-2 transition-all cursor-pointer hover:brightness-110 active:scale-98 shadow-lg disabled:opacity-50"
              style={{ backgroundColor: themeConfig.accent }}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>Validando Credenciais...</span>
                </>
              ) : (
                <>
                  <span>Entrar no Painel</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Access Helper */}
          <div className="pt-4 border-t border-zinc-800 text-center space-y-2">
            <span className="text-[11px] text-zinc-500 block">
              Ambiente de Demonstração / Testes
            </span>
            <button
              type="button"
              onClick={handleQuickDemoLogin}
              className="w-full py-2 px-3 rounded-sm bg-[#161820] hover:bg-[#1E222B] border border-zinc-700/70 text-xs font-semibold text-zinc-300 hover:text-white transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
              <span>Acessar com Credenciais Demo (1 Clique)</span>
            </button>
            <p className="text-[10px] text-zinc-500">
              Login oficial do dono: <code className="text-zinc-300 font-mono">dono@imperium.com</code> | Senha: <code className="text-zinc-300 font-mono">123456</code>
            </p>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-6 px-4 text-center text-xs text-zinc-600">
        <p>© {new Date().getFullYear()} {config.name} • Sistema de Gestão para Barbearias</p>
      </footer>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#14161C] border border-zinc-700 rounded-sm max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-amber-400">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="text-base font-bold text-white tracking-tight">Recuperação de Acesso</h3>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Por motivos de segurança da sua barbearia, a redefinição de senha do proprietário é coordenada diretamente pelo suporte técnico da plataforma ou via e-mail corporativo cadastrado.
            </p>
            <div className="p-3 bg-[#0B0C0E] border border-zinc-800 rounded-sm text-xs text-zinc-400">
              Entre em contato pelo WhatsApp de suporte ou use as credenciais de teste: <strong className="text-white">dono@imperium.com</strong> / <strong className="text-white">123456</strong>.
            </div>
            <button
              onClick={() => setShowForgotModal(false)}
              className="w-full py-2 rounded-sm bg-zinc-800 hover:bg-zinc-700 text-xs font-bold uppercase text-white transition-colors cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
