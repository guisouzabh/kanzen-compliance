import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

type OnboardingStatus = 'PENDENTE' | 'EM_ANDAMENTO' | 'CONCLUIDO';

interface EmpresaContextValue {
  empresas: {
    id: number;
    nome: string;
    cnpj?: string;
    razao_social?: string;
    cep?: string | null;
    endereco?: string | null;
    cidade?: string | null;
    estado?: string | null;
    logo_url?: string | null;
    parametro_maturidade?: number;
    termometro_sancoes_id?: number;
  }[];
  empresaSelecionada: number | null; // null quando não há empresa disponível
  setEmpresaSelecionada: (id: number | null) => void;
  onboardingStatus: OnboardingStatus | null;
  carregando: boolean;
}

const EmpresaContext = createContext<EmpresaContextValue | undefined>(undefined);

function empresaIdDoToken(): number | null {
  const token = localStorage.getItem('token');
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length < 2) return null;
  try {
    const payload = JSON.parse(atob(parts[1]));
    return typeof payload.empresaId === 'number' ? payload.empresaId : null;
  } catch {
    return null;
  }
}

export function EmpresaProvider({ children }: { children: React.ReactNode }) {
  const [empresas, setEmpresas] = useState<
    {
      id: number;
      nome: string;
      cnpj?: string;
      razao_social?: string;
      cep?: string | null;
      endereco?: string | null;
      cidade?: string | null;
      estado?: string | null;
      logo_url?: string | null;
    }[]
  >([]);
  const [empresaSelecionada, setEmpresaSelecionada] = useState<number | null>(null);
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus | null>(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    async function carregar() {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        setCarregando(true);
        const resp = await api.get('/usuarios/me/empresas');
        const lista = resp.data || [];
        setEmpresas(lista);
        const empresaDoToken = empresaIdDoToken();
        setEmpresaSelecionada((atual) => {
          if (!lista.length) return null;
          if (empresaDoToken && lista.some((empresa: any) => empresa.id === empresaDoToken)) {
            return empresaDoToken;
          }
          if (atual && lista.some((empresa: any) => empresa.id === atual)) return atual;
          return lista[0].id;
        });
      } finally {
        setCarregando(false);
      }
    }
    carregar();

    function handleTokenChange() {
      carregar();
    }

    window.addEventListener('auth:token', handleTokenChange);
    return () => {
      window.removeEventListener('auth:token', handleTokenChange);
    };
  }, []);

  useEffect(() => {
    let ativo = true;
    async function carregarOnboardingStatus() {
      if (!empresaSelecionada) {
        setOnboardingStatus(null);
        return;
      }
      try {
        const resp = await api.get('/onboarding', { params: { empresa_id: empresaSelecionada } });
        if (ativo) setOnboardingStatus(resp.data?.onboarding_status ?? 'PENDENTE');
      } catch {
        if (ativo) setOnboardingStatus(null);
      }
    }
    carregarOnboardingStatus();

    window.addEventListener('onboarding:atualizado', carregarOnboardingStatus);
    return () => {
      ativo = false;
      window.removeEventListener('onboarding:atualizado', carregarOnboardingStatus);
    };
  }, [empresaSelecionada]);

  return (
    <EmpresaContext.Provider
      value={{ empresas, empresaSelecionada, setEmpresaSelecionada, onboardingStatus, carregando }}
    >
      {children}
    </EmpresaContext.Provider>
  );
}

export function useEmpresaContext() {
  const ctx = useContext(EmpresaContext);
  if (!ctx) throw new Error('useEmpresaContext deve ser usado dentro de EmpresaProvider');
  return ctx;
}
