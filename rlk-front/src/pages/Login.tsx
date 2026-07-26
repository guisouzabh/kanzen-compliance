import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Card, Form, Input, Modal, Select, Typography, Space, Flex, message } from 'antd';
import api from '../services/api';

const { Text } = Typography;

interface EmpresaLogin {
  id: number;
  nome: string;
}

export default function Login() {
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [empresasParaEscolher, setEmpresasParaEscolher] = useState<EmpresaLogin[] | null>(null);
  const [empresaEscolhidaId, setEmpresaEscolhidaId] = useState<number | null>(null);
  const [confirmandoEmpresa, setConfirmandoEmpresa] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm();

  async function handleSubmit(values: { email: string; senha: string }) {
    setErro(null);
    setCarregando(true);

    try {
      const response = await api.post('/auth/login', values);
      localStorage.setItem('token', response.data.token);
      window.dispatchEvent(new Event('auth:token'));

      const empresas: EmpresaLogin[] = response.data.empresas || [];
      if (empresas.length > 1) {
        setEmpresasParaEscolher(empresas);
        return;
      }

      navigate('/home');
    } catch (err: any) {
      setErro(err?.response?.data?.erro || 'Erro ao fazer login');
    } finally {
      setCarregando(false);
    }
  }

  async function confirmarEmpresaEscolhida() {
    if (!empresaEscolhidaId) return;
    setConfirmandoEmpresa(true);
    try {
      const resp = await api.post('/usuarios/me/trocar-empresa', { empresa_id: empresaEscolhidaId });
      localStorage.setItem('token', resp.data.token);
      window.dispatchEvent(new Event('auth:token'));
      navigate('/home');
    } catch (err: any) {
      message.error(err?.response?.data?.erro || 'Erro ao selecionar empresa');
    } finally {
      setConfirmandoEmpresa(false);
    }
  }

  return (
    <Flex
      align="center"
      justify="center"
      style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #e8f1ff 0%, #f6f8fb 50%, #fff4d9 100%)' }}
    >
      <Card
        style={{ width: 360, boxShadow: '0 20px 60px -24px rgba(0,0,0,0.25)' }}
        bordered={false}
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <div style={{ textAlign: 'center' }}>
            <img
              src="/Vanttagem.png"
              alt="Vanttagem"
              style={{ width: '100%', maxWidth: 220, height: 'auto', marginBottom: 8 }}
            />
            <Text type="secondary">Acesse o painel administrativo</Text>
          </div>

          {erro && <Alert type="error" message={erro} showIcon />}

          <Form
            form={form}
            layout="vertical"
            initialValues={{ email: 'admin@teste.com', senha: '123456' }}
            onFinish={handleSubmit}
          >
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Informe o email' },
                { type: 'email', message: 'Email inválido' }
              ]}
            >
              <Input placeholder="voce@empresa.com" />
            </Form.Item>

            <Form.Item
              label="Senha"
              name="senha"
              rules={[{ required: true, message: 'Informe a senha' }]}
            >
              <Input.Password placeholder="••••••" />
            </Form.Item>

            <div style={{ textAlign: 'right', marginBottom: 12 }}>
              <Link to="/esqueci-senha">Esqueci minha senha</Link>
            </div>

            <Button
              type="primary"
              htmlType="submit"
              block
              loading={carregando}
              size="large"
            >
              Entrar
            </Button>
          </Form>
        </Space>
      </Card>

      <Modal
        title="Selecione a empresa"
        open={!!empresasParaEscolher}
        closable={false}
        maskClosable={false}
        keyboard={false}
        onOk={confirmarEmpresaEscolhida}
        okButtonProps={{ disabled: !empresaEscolhidaId, loading: confirmandoEmpresa }}
        okText="Continuar"
        cancelButtonProps={{ style: { display: 'none' } }}
      >
        <Typography.Paragraph type="secondary">
          Seu usuário tem acesso a mais de uma empresa. Escolha com qual deseja trabalhar agora — depois você pode
          trocar pelo menu do seu usuário.
        </Typography.Paragraph>
        <Select
          style={{ width: '100%' }}
          placeholder="Selecione a empresa"
          value={empresaEscolhidaId ?? undefined}
          onChange={(value) => setEmpresaEscolhidaId(value)}
          options={(empresasParaEscolher || []).map((empresa) => ({ value: empresa.id, label: empresa.nome }))}
        />
      </Modal>
    </Flex>
  );
}
