import type { CompartilhamentosPorProcesso } from '../types';

export const COMPARTILHAMENTOS_MOCK: CompartilhamentosPorProcesso = {
  'RH-001': {
    'dado-rh-001-1': ['terceiro-microsoft'],
    'dado-rh-001-3': ['terceiro-bioid'],
  },
  'RH-002': {
    'dado-rh-002-1': ['terceiro-microsoft'],
    'dado-rh-002-2': ['terceiro-aws'],
  },
  'FIN-002': {
    'dado-fin-002-1': ['terceiro-microsoft'],
    'dado-fin-002-2': ['terceiro-aws'],
    'dado-fin-002-3': ['terceiro-aws'],
  },
};
