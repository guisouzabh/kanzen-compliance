import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider, App as AntApp, theme } from 'antd';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Empresas from './pages/Empresas';
import Requisitos from './pages/Requisitos';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Atividades from './pages/Atividades';
import Areas from './pages/Areas';
import Usuarios from './pages/Usuarios';
import Unidades from './pages/Unidades';
import Subareas from './pages/Subareas';
import Subarea2 from './pages/Subarea2';
import Hierarquia from './pages/Hierarquia';
import Notificacoes from './pages/Notificacoes';
import DocumentosRegulatorios from './pages/DocumentosRegulatorios';
import DocumentosEmpresa from './pages/DocumentosEmpresa';
import DocumentoEmpresaDetalhe from './pages/DocumentoEmpresaDetalhe';
import InventarioDados from './pages/InventarioDados';
import CategoriasDados from './pages/CategoriasDados';
import Processos from './pages/Processos';
import BaseLegais from './pages/BaseLegais';
import SolicitacoesTitular from './pages/SolicitacoesTitular';
import PainelMaturidadeSancoes from './pages/PainelMaturidadeSancoes';
import EmpresaDadosStatus from './pages/EmpresaDadosStatus';
import DiagnosticoLgpd from './pages/DiagnosticoLgpd';
import NovoRequisito from './pages/NovoRequisito';
import MatrizAcoes from './pages/MatrizAcoes';
import MatrizAcoesKanban from './pages/MatrizAcoesKanban';
import ProjetosAcoes from './pages/ProjetosAcoes';
import ProjetoAcoesDetalhe from './pages/ProjetoAcoesDetalhe';
import MeuPerfil from './pages/MeuPerfil';
import ModuloPlaceholder from './pages/ModuloPlaceholder';
import AvaliacaoRisco from './pages/AvaliacaoRisco';
import GestaoTerceiros from './pages/GestaoTerceiros';
import Comites from './pages/Comites';
import Dpo from './pages/Dpo';
import Capacitacao from './pages/Capacitacao';
import TreinamentoDetalhe from './pages/TreinamentoDetalhe';
import TurmaDetalhe from './pages/TurmaDetalhe';
import Colaboradores from './pages/Colaboradores';
import TreinamentoPublico from './pages/TreinamentoPublico';
import CentralPrivacidadePrototype from './prototipos/central-privacidade';
import IncidenteSegurancaPrototype from '../prototipo/IncidenteSeguranca';
import { EmpresaProvider } from './contexts/EmpresaContext';
import MainLayout from './layouts/MainLayout';
import RequireAuth from './components/RequireAuth';
import 'antd/dist/reset.css';
import './index.css';

const PrototipoInventario = React.lazy(() => import('../prototipo/inventario'));
const PrototipoOrigensColeta = React.lazy(() => import('../prototipo/inventario/origens-coleta'));
const GestaoRiscosPrototipo = React.lazy(() => import('../prototipo/gestaoriscos'));
const OnboardingLgpd = React.lazy(() => import('../prototipo/onboarding/App.jsx'));

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#0a3b8f',
          colorInfo: '#0a3b8f',
          colorLink: '#ea4f9e',
          colorSuccess: '#27ae60',
          borderRadius: 8,
          fontFamily: "'Poppins', 'Segoe UI', sans-serif",
          fontSize: 12,
          controlHeight: 34
        },
        components: {
          Layout: {
            headerHeight: 60
          },
          Menu: {
            itemHeight: 36,
            itemBorderRadius: 8
          },
          Tabs: {
            titleFontSize: 12,
            horizontalItemGutter: 24
          },
          Tag: {
            fontSize: 11
          },
          Input: {
            paddingBlock: 4
          },
          Select: {
            optionFontSize: 12
          },
          Button: {
            fontWeight: 500
          },
          Card: {
            headerFontSize: 14
          },
          Table: {
            cellFontSize: 12,
            headerBg: '#f4f7ff'
          }
        }
      }}
    >
      <AntApp>
        <EmpresaProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/esqueci-senha" element={<ForgotPassword />} />

              {/* Rotas públicas do treinamento — sem layout do sistema */}
              <Route path="/t/magic/:token" element={<TreinamentoPublico />} />
              <Route path="/t/:slug" element={<TreinamentoPublico />} />
              <Route
                path="/prototipo/inventario"
                element={
                  <React.Suspense fallback={null}>
                    <PrototipoInventario />
                  </React.Suspense>
                }
              />

              <Route element={<RequireAuth />}>
                <Route
                  path="/onboarding-lgpd"
                  element={
                    <React.Suspense fallback={null}>
                      <OnboardingLgpd />
                    </React.Suspense>
                  }
                />
                <Route element={<MainLayout />}>
                  <Route path="/home" element={<Home />} />
                  <Route path="/atividades" element={<Atividades />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/empresas" element={<Empresas />} />
                  <Route path="/unidades" element={<Unidades />} />
                  <Route path="/areas" element={<Areas />} />
                  <Route path="/subareas" element={<Subareas />} />
                  <Route path="/subareas2" element={<Subarea2 />} />
                  <Route path="/hierarquia" element={<Hierarquia />} />
                  <Route path="/usuarios" element={<Usuarios />} />

                  <Route path="/documentos-regulatorios" element={<DocumentosRegulatorios />} />
                  <Route path="/documentos-empresa" element={<DocumentosEmpresa />} />
                  <Route path="/documentos-empresa/novo" element={<DocumentoEmpresaDetalhe />} />
                  <Route path="/documentos-empresa/:id" element={<DocumentoEmpresaDetalhe />} />
                  <Route path="/documentos-regulatorios/:id/secoes" element={<Navigate to="/documentos-regulatorios" replace />} />
                  <Route path="/documento-conteudo" element={<Navigate to="/documentos-empresa" replace />} />
                  <Route path="/documentos-modelo-secoes" element={<Navigate to="/documentos-empresa" replace />} />
                  <Route path="/documentos-conteudo-secoes" element={<Navigate to="/documentos-empresa" replace />} />
                  <Route path="/assistente-secoes" element={<Navigate to="/documentos-empresa" replace />} />
                  <Route path="/comites" element={<Comites />} />
                  <Route path="/dpo" element={<Dpo />} />

                  <Route path="/inventario-dados" element={<InventarioDados />} />
                  <Route
                    path="/inventario-dados/prototipo"
                    element={
                      <React.Suspense fallback={null}>
                        <PrototipoInventario embedded />
                      </React.Suspense>
                    }
                  />
                  <Route
                    path="/inventario-dados/origens-coletas"
                    element={
                      <React.Suspense fallback={null}>
                        <PrototipoOrigensColeta />
                      </React.Suspense>
                    }
                  />
                  <Route path="/base-legais" element={<BaseLegais />} />
                  <Route path="/categorias-dados" element={<CategoriasDados />} />
                  <Route path="/processos" element={<Processos />} />
                  <Route path="/lgpd-mapa" element={<Navigate to="/inventario-dados/prototipo" replace />} />

                  <Route path="/projetos-acoes" element={<ProjetosAcoes />} />
                  <Route path="/projetos-acoes/:id" element={<ProjetoAcoesDetalhe />} />
                  <Route path="/matriz-acoes" element={<MatrizAcoes />} />
                  <Route path="/matriz-acoes-kanban" element={<MatrizAcoesKanban />} />

                  <Route path="/requisitos" element={<Requisitos />} />
                  <Route path="/requisitos/novo" element={<NovoRequisito />} />

                  <Route path="/empresa-dados-status" element={<EmpresaDadosStatus />} />
                  <Route path="/diagnostico-lgpd" element={<DiagnosticoLgpd />} />
                  <Route path="/painel-maturidade-sancoes" element={<PainelMaturidadeSancoes />} />
                  <Route path="/solicitacoes-titular" element={<SolicitacoesTitular />} />

                  <Route path="/riscos" element={<AvaliacaoRisco />} />
                  <Route
                    path="/gestaoriscos"
                    element={
                      <React.Suspense fallback={null}>
                        <GestaoRiscosPrototipo embedded />
                      </React.Suspense>
                    }
                  />
                  <Route path="/gestao-terceiros/*" element={<GestaoTerceiros />} />
                  <Route path="/capacitacao" element={<Capacitacao />} />
                  <Route path="/capacitacao/:id" element={<TreinamentoDetalhe />} />
                  <Route path="/capacitacao/turmas/:turmaId" element={<TurmaDetalhe />} />
                  <Route path="/colaboradores" element={<Colaboradores />} />
                  <Route
                    path="/auditoria"
                    element={<ModuloPlaceholder title="Auditoria" description="Modulo em construcao." />}
                  />
                  <Route
                    path="/relatorios-operacionais"
                    element={
                      <ModuloPlaceholder
                        title="Relatorios Operacionais"
                        description="Area de consulta operacional em modo somente leitura."
                      />
                    }
                  />

                  <Route path="/notificacoes" element={<Notificacoes />} />
                  <Route path="/meu-perfil" element={<MeuPerfil />} />

                  <Route element={<RequireAuth allowedRoles={['ADMIN_MESTRE', 'ADMIN', 'USUARIO', 'GESTOR']} />}>
                    <Route path="/prototipos/central-privacidade" element={<CentralPrivacidadePrototype />} />
                    <Route path="/prototipos/incidente-seguranca" element={<IncidenteSegurancaPrototype />} />
                  </Route>

                  <Route element={<RequireAuth allowedRoles={['ADMIN_MESTRE']} />}>
                    <Route
                      path="/mestre"
                      element={
                        <ModuloPlaceholder
                          title="Administracao Mestre"
                          description="Visao global da plataforma para o perfil ADMIN_MESTRE."
                        />
                      }
                    />
                    <Route
                      path="/mestre/auditoria-plataforma"
                      element={
                        <ModuloPlaceholder
                          title="Auditoria da Plataforma"
                          description="Trilha de auditoria e eventos da camada mestre."
                        />
                      }
                    />
                  </Route>

                  <Route path="*" element={<Navigate to="/home" replace />} />
                </Route>
              </Route>
            </Routes>
          </BrowserRouter>
        </EmpresaProvider>
      </AntApp>
    </ConfigProvider>
  </React.StrictMode>
);
