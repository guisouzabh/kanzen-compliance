import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Flex,
  Form,
  Input,
  Space,
  Steps,
  Typography
} from 'antd';
import api from '../services/api';

const { Title, Text } = Typography;

type ForgotFormValues = {
  email: string;
};

type CodeFormValues = {
  codigo: string;
};

type PasswordFormValues = {
  novaSenha: string;
  confirmarSenha: string;
};

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [forgotForm] = Form.useForm<ForgotFormValues>();
  const [codeForm] = Form.useForm<CodeFormValues>();
  const [passwordForm] = Form.useForm<PasswordFormValues>();

  const [stepAtual, setStepAtual] = useState(0);
  const [emailInformado, setEmailInformado] = useState('');
  const [codigoInformado, setCodigoInformado] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const itensSteps = useMemo(
    () => [
      { title: 'E-mail' },
      { title: 'Código' },
      { title: 'Nova senha' }
    ],
    []
  );

  function limparFeedback() {
    setErro(null);
    setMensagem(null);
  }

  function obterMensagemErro(error: unknown, fallback: string): string {
    const maybeErro = (error as { response?: { data?: { erro?: string } } })?.response?.data?.erro;
    return typeof maybeErro === 'string' && maybeErro.trim() ? maybeErro : fallback;
  }

  async function solicitarCodigo(values: ForgotFormValues) {
    limparFeedback();
    setCarregando(true);

    try {
      const email = values.email.trim().toLowerCase();
      await api.post('/auth/forgot-password', { email });
      setEmailInformado(email);
      setStepAtual(1);
      setMensagem(`Código enviado para ${email}.`);
    } catch (error: unknown) {
      setErro(obterMensagemErro(error, 'Não foi possível enviar o código agora.'));
    } finally {
      setCarregando(false);
    }
  }

  async function validarCodigo(values: CodeFormValues) {
    limparFeedback();
    setCarregando(true);

    try {
      const codigo = values.codigo.trim();
      await api.post('/auth/verify-reset-code', {
        email: emailInformado,
        codigo
      });
      setCodigoInformado(codigo);
      setStepAtual(2);
      setMensagem('Código validado. Agora defina sua nova senha.');
    } catch (error: unknown) {
      setErro(obterMensagemErro(error, 'Código inválido ou expirado.'));
    } finally {
      setCarregando(false);
    }
  }

  async function redefinirSenha(values: PasswordFormValues) {
    limparFeedback();
    setCarregando(true);

    try {
      await api.post('/auth/reset-password', {
        email: emailInformado,
        codigo: codigoInformado,
        novaSenha: values.novaSenha
      });
      setMensagem('Senha redefinida com sucesso. Redirecionando para o login...');
      setTimeout(() => navigate('/login'), 1300);
    } catch (error: unknown) {
      setErro(obterMensagemErro(error, 'Não foi possível redefinir a senha.'));
    } finally {
      setCarregando(false);
    }
  }

  async function reenviarCodigo() {
    if (!emailInformado) return;
    await solicitarCodigo({ email: emailInformado });
    codeForm.resetFields(['codigo']);
  }

  function trocarEmail() {
    limparFeedback();
    setStepAtual(0);
    setCodigoInformado('');
    codeForm.resetFields();
    passwordForm.resetFields();
  }

  return (
    <Flex
      align="center"
      justify="center"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e8f1ff 0%, #f6f8fb 50%, #fff4d9 100%)'
      }}
    >
      <Card
        style={{ width: 440, boxShadow: '0 20px 60px -24px rgba(0,0,0,0.25)' }}
        bordered={false}
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <div style={{ textAlign: 'center' }}>
            <img
              src="/Vanttagem.png"
              alt="Vanttagem"
              style={{ width: '100%', maxWidth: 220, height: 'auto', marginBottom: 8 }}
            />
            <Title level={4} style={{ marginBottom: 2 }}>
              Redefinição de senha
            </Title>
            <Text type="secondary">
              Fluxo seguro em 3 etapas para recuperar seu acesso.
            </Text>
          </div>

          <Steps current={stepAtual} items={itensSteps} size="small" />

          {erro && <Alert type="error" message={erro} showIcon />}
          {mensagem && <Alert type="success" message={mensagem} showIcon />}

          <div style={{ minHeight: 250, transition: 'all .25s ease' }}>
            {stepAtual === 0 && (
              <Form form={forgotForm} layout="vertical" onFinish={solicitarCodigo}>
                <Form.Item
                  label="E-mail"
                  name="email"
                  rules={[
                    { required: true, message: 'Informe o e-mail' },
                    { type: 'email', message: 'E-mail inválido' }
                  ]}
                >
                  <Input placeholder="voce@empresa.com" />
                </Form.Item>

                <Button type="primary" htmlType="submit" block loading={carregando}>
                  Enviar código
                </Button>
              </Form>
            )}

            {stepAtual === 1 && (
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <Alert
                  type="info"
                  showIcon
                  message={`Código enviado para ${emailInformado}`}
                />

                <Form form={codeForm} layout="vertical" onFinish={validarCodigo}>
                  <Form.Item
                    label="Código recebido"
                    name="codigo"
                    rules={[
                      { required: true, message: 'Informe o código recebido' },
                      { len: 6, message: 'O código deve ter 6 dígitos' }
                    ]}
                  >
                    <Input maxLength={6} placeholder="000000" />
                  </Form.Item>

                  <Button type="primary" htmlType="submit" block loading={carregando}>
                    Validar código
                  </Button>
                </Form>

                <Flex justify="space-between" gap={8}>
                  <Button onClick={trocarEmail}>Trocar e-mail</Button>
                  <Button type="link" onClick={reenviarCodigo} style={{ paddingInline: 0 }}>
                    Reenviar código
                  </Button>
                </Flex>
              </Space>
            )}

            {stepAtual === 2 && (
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <Alert
                  type="info"
                  showIcon
                  message={`E-mail: ${emailInformado} | Código validado`}
                />

                <Form form={passwordForm} layout="vertical" onFinish={redefinirSenha}>
                  <Form.Item
                    label="Nova senha"
                    name="novaSenha"
                    rules={[
                      { required: true, message: 'Informe a nova senha' },
                      { min: 6, message: 'A senha deve ter no mínimo 6 caracteres' }
                    ]}
                  >
                    <Input.Password placeholder="••••••" />
                  </Form.Item>

                  <Form.Item
                    label="Confirmar nova senha"
                    name="confirmarSenha"
                    dependencies={['novaSenha']}
                    rules={[
                      { required: true, message: 'Confirme a nova senha' },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('novaSenha') === value) {
                            return Promise.resolve();
                          }
                          return Promise.reject(new Error('As senhas não conferem'));
                        }
                      })
                    ]}
                  >
                    <Input.Password placeholder="••••••" />
                  </Form.Item>

                  <Button type="primary" htmlType="submit" block loading={carregando}>
                    Redefinir senha
                  </Button>
                </Form>

                <Button onClick={() => setStepAtual(1)}>Voltar para código</Button>
              </Space>
            )}
          </div>

          <Text style={{ textAlign: 'center', display: 'block' }}>
            <Link to="/login">Voltar para login</Link>
          </Text>
        </Space>
      </Card>
    </Flex>
  );
}
