import { Tag } from 'antd';
import type { StatusRisco } from '../types';

const CFG: Record<StatusRisco, { color: string; label: string }> = {
  ABERTO: { color: 'blue', label: 'Aberto' },
  EM_TRATAMENTO: { color: 'orange', label: 'Em tratamento' },
  ACEITO: { color: 'purple', label: 'Aceito' },
  ENCERRADO: { color: 'default', label: 'Encerrado' },
};

export default function StatusTag({ status }: { status: StatusRisco }) {
  const { color, label } = CFG[status];
  return <Tag color={color}>{label}</Tag>;
}
