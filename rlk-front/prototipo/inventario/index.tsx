import { useState } from 'react';
import { App, ConfigProvider, theme } from 'antd';
import { AppShell } from './shell/AppShell';
import { ListagemProcessos } from './pages/ListagemProcessos';
import { DrawerDadosTratados } from './drawer/DrawerDadosTratados';
import { DrawerEdicaoProcesso } from './drawer/DrawerEdicaoProcesso';
import { CATALOGO_PADRAO } from './mocks/catalogoCategorias';
import { COMPARTILHAMENTOS_MOCK } from './mocks/compartilhamentos';
import { DADOS_TRATADOS_MOCK } from './mocks/dadosTratados';
import { ORIGENS_COLETA_MOCK } from './mocks/origensColeta';
import { PROCESSOS_MOCK } from './mocks/processos';
import { TERCEIROS_SISTEMA_MOCK } from './mocks/terceiros';
import { colors } from './theme/tokens';
import type {
  CategoriaDado,
  CompartilhamentoPorDado,
  CompartilhamentosPorProcesso,
  DadosPorProcesso,
  DadoTratado,
  OrigemColeta,
  Processo,
  TerceiroSistema,
} from './types';

interface InventarioDadosPrototypeProps {
  embedded?: boolean;
}

function sanitizeCompartilhamento(dados: DadoTratado[], compartilhamentoAtual: CompartilhamentoPorDado = {}) {
  const dadosIds = new Set(dados.map((dado) => dado.id));
  return Object.fromEntries(Object.entries(compartilhamentoAtual).filter(([dadoId]) => dadosIds.has(dadoId)));
}

function InventarioDadosPrototype({ embedded = false }: InventarioDadosPrototypeProps) {
  const { message } = App.useApp();
  const [catalogo, setCatalogo] = useState<CategoriaDado[]>(() => [...CATALOGO_PADRAO]);
  const [origensColeta] = useState<OrigemColeta[]>(() => [...ORIGENS_COLETA_MOCK]);
  const [terceiros] = useState<TerceiroSistema[]>(() => [...TERCEIROS_SISTEMA_MOCK]);
  const [dadosPorProcesso, setDadosPorProcesso] = useState<DadosPorProcesso>(() => ({ ...DADOS_TRATADOS_MOCK }));
  const [compartilhamentosPorProcesso, setCompartilhamentosPorProcesso] = useState<CompartilhamentosPorProcesso>(
    () => ({ ...COMPARTILHAMENTOS_MOCK }),
  );
  const [selectedDadosProcesso, setSelectedDadosProcesso] = useState<Processo | null>(null);
  const [selectedProcesso, setSelectedProcesso] = useState<Processo | null>(null);

  const handleDadosChange = (processoId: string, dados: DadoTratado[]) => {
    setDadosPorProcesso((current) => ({
      ...current,
      [processoId]: dados,
    }));
    setCompartilhamentosPorProcesso((current) => ({
      ...current,
      [processoId]: sanitizeCompartilhamento(dados, current[processoId]),
    }));
  };

  const handleCompartilhamentoChange = (processoId: string, compartilhamento: CompartilhamentoPorDado) => {
    setCompartilhamentosPorProcesso((current) => ({
      ...current,
      [processoId]: compartilhamento,
    }));
  };

  const content = (
    <>
      <ListagemProcessos
        dadosPorProcesso={dadosPorProcesso}
        onOpenDados={setSelectedDadosProcesso}
        onOpenProcesso={setSelectedProcesso}
        processos={PROCESSOS_MOCK}
      />
      <DrawerDadosTratados
        catalogo={catalogo}
        compartilhamento={selectedDadosProcesso ? (compartilhamentosPorProcesso[selectedDadosProcesso.id] ?? {}) : {}}
        dados={selectedDadosProcesso ? (dadosPorProcesso[selectedDadosProcesso.id] ?? []) : []}
        key={selectedDadosProcesso?.id ? `dados-${selectedDadosProcesso.id}` : 'dados-sem-processo'}
        onCatalogoChange={setCatalogo}
        onCompartilhamentoChange={handleCompartilhamentoChange}
        onClose={() => setSelectedDadosProcesso(null)}
        onDadosChange={handleDadosChange}
        open={selectedDadosProcesso !== null}
        origensColeta={origensColeta}
        processo={selectedDadosProcesso}
        terceiros={terceiros}
      />
      <DrawerEdicaoProcesso
        key={selectedProcesso?.id ?? 'sem-processo'}
        onClose={() => setSelectedProcesso(null)}
        open={selectedProcesso !== null}
        processo={selectedProcesso}
      />
    </>
  );

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: colors.accentSlate,
          colorInfo: colors.accentSlate,
          colorText: colors.textPrimary,
          colorTextSecondary: colors.textSecondary,
          borderRadius: 8,
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif",
        },
        components: {
          Card: { paddingLG: 24 },
          Table: { headerBg: colors.surfaceMuted },
        },
      }}
    >
      {embedded ? (
        <div style={{ background: colors.page, minHeight: 'calc(100vh - 148px)', padding: 10 }}>
          {content}
        </div>
      ) : (
        <AppShell onNovoProcesso={() => message.info('Fluxo de novo processo será implementado nas próximas iterações.')}>
          {content}
        </AppShell>
      )}
    </ConfigProvider>
  );
}

export default InventarioDadosPrototype;
