import { Button, Space } from 'antd';

export type StatusAcao = 'PLANEJADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'IMPEDIDA';

const OPCOES: Array<{ value: StatusAcao; label: string; bg: string; color: string }> = [
  { value: 'PLANEJADA', label: 'Planejada', bg: '#595959', color: '#ffffff' },
  { value: 'EM_ANDAMENTO', label: 'Em andamento', bg: '#91caff', color: '#003a8c' },
  { value: 'CONCLUIDA', label: 'Concluída', bg: '#b7eb8f', color: '#135200' },
  { value: 'IMPEDIDA', label: 'Impedida', bg: '#ffa39e', color: '#820014' }
];

function StatusAcaoToolbar({
  value,
  onChange
}: {
  value: StatusAcao;
  onChange: (status: StatusAcao) => void;
}) {
  return (
    <Space size={4} wrap>
      {OPCOES.map((opcao) => {
        const ativo = value === opcao.value;
        return (
          <Button
            key={opcao.value}
            size="small"
            onClick={() => onChange(opcao.value)}
            style={{
              background: ativo ? opcao.bg : '#ffffff',
              color: ativo ? opcao.color : '#8c8c8c',
              borderColor: ativo ? opcao.bg : '#d9d9d9'
            }}
          >
            {opcao.label}
          </Button>
        );
      })}
    </Space>
  );
}

export default StatusAcaoToolbar;
