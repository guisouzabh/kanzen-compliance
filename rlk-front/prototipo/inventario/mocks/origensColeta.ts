import type { OrigemColeta } from '../types';

export const ORIGENS_COLETA_MOCK: OrigemColeta[] = [
  {
    id: 'origem-titular-formulario',
    nome: 'Formulário preenchido pelo titular',
    tipo: 'TITULAR',
    formaColeta: 'Formulário digital ou físico',
    fonte: 'Titular dos dados',
    responsavel: 'Área solicitante',
    padrao: true,
  },
  {
    id: 'origem-sistema-rh',
    nome: 'Sistema de RH',
    tipo: 'SISTEMA',
    formaColeta: 'Integração interna',
    fonte: 'Plataforma de gestão de pessoas',
    responsavel: 'Recursos Humanos',
    padrao: true,
  },
  {
    id: 'origem-sistema-erp',
    nome: 'ERP financeiro',
    tipo: 'SISTEMA',
    formaColeta: 'Registro operacional',
    fonte: 'Sistema financeiro corporativo',
    responsavel: 'Financeiro',
    padrao: true,
  },
  {
    id: 'origem-terceiro-clinica',
    nome: 'Clínica ocupacional',
    tipo: 'TERCEIRO',
    formaColeta: 'Documento enviado por prestador',
    fonte: 'Fornecedor de medicina do trabalho',
    responsavel: 'Recursos Humanos',
    padrao: true,
  },
];
