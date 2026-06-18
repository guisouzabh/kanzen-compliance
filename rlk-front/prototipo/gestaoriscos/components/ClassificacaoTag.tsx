import { Tag } from 'antd';
import type { ClassificacaoRisco } from '../types';

const CFG: Record<ClassificacaoRisco, { color: string; label: string }> = {
  BAIXO: { color: 'success', label: 'Baixo' },
  MEDIO: { color: 'warning', label: 'Médio' },
  ALTO: { color: 'orange', label: 'Alto' },
  CRITICO: { color: 'error', label: 'Crítico' },
};

export default function ClassificacaoTag({ classificacao }: { classificacao: ClassificacaoRisco }) {
  const { color, label } = CFG[classificacao];
  return (
    <Tag color={color} style={{ fontWeight: 600 }}>
      {label}
    </Tag>
  );
}
