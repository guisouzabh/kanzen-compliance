import { type ChangeEvent, useRef, useState } from 'react';
import { Button, Flex, Input, Space, Typography, message } from 'antd';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import { Table } from '@tiptap/extension-table';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TableRow from '@tiptap/extension-table-row';

type TiptapDocumentoEditorProps = {
  salvando?: boolean;
  onCancel: () => void;
  onImageUpload?: (file: File) => Promise<string>;
  onSave: (payload: { titulo: string; html: string }) => Promise<void>;
};

const conteudoInicial = `
  <h2>OBJETIVO</h2>
  <p>Descreva o objetivo do documento.</p>
  <h2>PROCEDIMENTO</h2>
  <h3>Etapa inicial</h3>
  <p>Edite este conteúdo, insira tabelas ou imagens para testar a experiência.</p>
`;

const coresTexto = ['#111827', '#0b5be1', '#047857', '#b45309', '#b91c1c'];
const coresDestaque = ['#fef3c7', '#dbeafe', '#dcfce7', '#fee2e2'];

function TiptapDocumentoEditor({ salvando = false, onCancel, onImageUpload, onSave }: TiptapDocumentoEditorProps) {
  const [titulo, setTitulo] = useState('Documento TipTap');
  const [enviandoImagem, setEnviandoImagem] = useState(false);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3]
        }
      }),
      TextStyle,
      Color,
      Highlight.configure({
        multicolor: true
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph']
      }),
      Link.configure({
        openOnClick: false
      }),
      Image.configure({
        inline: false,
        allowBase64: false
      }),
      Table.configure({
        resizable: true
      }),
      TableRow,
      TableHeader,
      TableCell
    ],
    content: conteudoInicial,
    editorProps: {
      attributes: {
        class: 'tiptap-documento-editor'
      },
      handlePaste: (_view, event) => {
        const arquivos = Array.from(event.clipboardData?.files ?? []).filter((file) =>
          file.type.startsWith('image/')
        );

        if (!arquivos.length) return false;
        event.preventDefault();
        arquivos.forEach((file) => {
          inserirArquivoImagem(file);
        });
        return true;
      }
    }
  });

  async function inserirArquivoImagem(file: File) {
    if (!editor || !onImageUpload) return;

    try {
      setEnviandoImagem(true);
      const url = await onImageUpload(file);
      editor.chain().focus().setImage({ src: url, alt: file.name }).run();
    } catch (_err) {
      message.error('Não foi possível inserir a imagem');
    } finally {
      setEnviandoImagem(false);
    }
  }

  function inserirImagemUrl() {
    if (!editor) return;
    const url = window.prompt('URL da imagem');
    if (!url) return;
    editor.chain().focus().setImage({ src: url }).run();
  }

  async function handleSelecionarImagem(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    await inserirArquivoImagem(file);
  }

  function inserirLink() {
    if (!editor) return;
    const url = window.prompt('URL do link');
    if (!url) return;
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }

  function removerLink() {
    editor?.chain().focus().extendMarkRange('link').unsetLink().run();
  }

  function limparFormatacao() {
    editor?.chain().focus().unsetAllMarks().clearNodes().run();
  }

  async function salvar() {
    if (!editor) return;
    const tituloLimpo = titulo.trim();
    const html = editor.getHTML();

    if (!tituloLimpo) {
      message.warning('Informe um título para salvar o HTML.');
      return;
    }

    if (!editor.getText().trim()) {
      message.warning('Digite algum conteúdo antes de salvar.');
      return;
    }

    await onSave({ titulo: tituloLimpo, html });
  }

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Input
        value={titulo}
        onChange={(event) => setTitulo(event.target.value)}
        placeholder="Título do documento"
        maxLength={120}
      />

      <Space direction="vertical" size={8} style={{ width: '100%' }}>
        <Flex gap={8} wrap>
          <Button
            size="small"
            type={editor?.isActive('heading', { level: 2 }) ? 'primary' : 'default'}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            H2
          </Button>
          <Button
            size="small"
            type={editor?.isActive('heading', { level: 3 }) ? 'primary' : 'default'}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
          >
            H3
          </Button>
          <Button
            size="small"
            type={editor?.isActive('paragraph') ? 'primary' : 'default'}
            onClick={() => editor?.chain().focus().setParagraph().run()}
          >
            Texto
          </Button>
          <Button size="small" onClick={() => editor?.chain().focus().setHorizontalRule().run()}>
            Linha
          </Button>
          <Button size="small" onClick={() => editor?.chain().focus().undo().run()}>
            Desfazer
          </Button>
          <Button size="small" onClick={() => editor?.chain().focus().redo().run()}>
            Refazer
          </Button>
        </Flex>

        <Flex gap={8} wrap>
          <Button
            size="small"
            type={editor?.isActive('bold') ? 'primary' : 'default'}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            B
          </Button>
          <Button
            size="small"
            type={editor?.isActive('italic') ? 'primary' : 'default'}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            I
          </Button>
          <Button
            size="small"
            type={editor?.isActive('underline') ? 'primary' : 'default'}
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
          >
            U
          </Button>
          <Button
            size="small"
            type={editor?.isActive('strike') ? 'primary' : 'default'}
            onClick={() => editor?.chain().focus().toggleStrike().run()}
          >
            S
          </Button>
          <Button
            size="small"
            type={editor?.isActive('blockquote') ? 'primary' : 'default'}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          >
            Citação
          </Button>
          <Button
            size="small"
            type={editor?.isActive('codeBlock') ? 'primary' : 'default'}
            onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
          >
            Código
          </Button>
          <Button size="small" onClick={limparFormatacao}>
            Limpar
          </Button>
        </Flex>

        <Flex gap={8} wrap>
          <Button
            size="small"
            type={editor?.isActive('bulletList') ? 'primary' : 'default'}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            Lista
          </Button>
          <Button
            size="small"
            type={editor?.isActive('orderedList') ? 'primary' : 'default'}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            Numerada
          </Button>
          <Button size="small" onClick={() => editor?.chain().focus().setTextAlign('left').run()}>
            Esquerda
          </Button>
          <Button size="small" onClick={() => editor?.chain().focus().setTextAlign('center').run()}>
            Centro
          </Button>
          <Button size="small" onClick={() => editor?.chain().focus().setTextAlign('right').run()}>
            Direita
          </Button>
          <Button size="small" onClick={() => editor?.chain().focus().setTextAlign('justify').run()}>
            Justificar
          </Button>
        </Flex>

        <Flex gap={8} wrap align="center">
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            Cor
          </Typography.Text>
          {coresTexto.map((cor) => (
            <Button
              key={cor}
              size="small"
              aria-label={`Cor ${cor}`}
              onClick={() => editor?.chain().focus().setColor(cor).run()}
              style={{ background: cor, borderColor: cor, height: 24, padding: 0, width: 24 }}
            />
          ))}
          <Button size="small" onClick={() => editor?.chain().focus().unsetColor().run()}>
            Sem cor
          </Button>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            Destaque
          </Typography.Text>
          {coresDestaque.map((cor) => (
            <Button
              key={cor}
              size="small"
              aria-label={`Destaque ${cor}`}
              onClick={() => editor?.chain().focus().toggleHighlight({ color: cor }).run()}
              style={{ background: cor, borderColor: '#d9d9d9', height: 24, padding: 0, width: 24 }}
            />
          ))}
          <Button size="small" onClick={() => editor?.chain().focus().unsetHighlight().run()}>
            Sem destaque
          </Button>
        </Flex>

        <Flex gap={8} wrap>
          <Button size="small" onClick={inserirLink}>
            Link
          </Button>
          <Button size="small" onClick={removerLink}>
            Remover link
          </Button>
          <Button size="small" loading={enviandoImagem} onClick={() => imageInputRef.current?.click()}>
            Imagem arquivo
          </Button>
          <Button size="small" onClick={inserirImagemUrl}>
            Imagem URL
          </Button>
          <Button
            size="small"
            onClick={() => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
          >
            Inserir tabela
          </Button>
          <Button size="small" onClick={() => editor?.chain().focus().addColumnBefore().run()}>
            Coluna antes
          </Button>
          <Button size="small" onClick={() => editor?.chain().focus().addColumnAfter().run()}>
            Coluna depois
          </Button>
          <Button size="small" onClick={() => editor?.chain().focus().addRowBefore().run()}>
            Linha antes
          </Button>
          <Button size="small" onClick={() => editor?.chain().focus().addRowAfter().run()}>
            Linha depois
          </Button>
          <Button size="small" onClick={() => editor?.chain().focus().toggleHeaderRow().run()}>
            Cabeçalho
          </Button>
          <Button size="small" danger onClick={() => editor?.chain().focus().deleteTable().run()}>
            Remover tabela
          </Button>
        </Flex>
      </Space>

      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp"
        style={{ display: 'none' }}
        onChange={handleSelecionarImagem}
      />

      <div
        style={{
          border: '1px solid #d9d9d9',
          borderRadius: 6,
          minHeight: 340,
          padding: 16
        }}
      >
        <EditorContent editor={editor} />
      </div>

      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
        POC: cole imagens direto no editor ou use Imagem arquivo; o HTML será salvo localmente no grid.
      </Typography.Text>

      <Flex justify="flex-end" gap={8}>
        <Button onClick={onCancel}>Cancelar</Button>
        <Button type="primary" loading={salvando} onClick={salvar}>
          Salvar HTML
        </Button>
      </Flex>
    </Space>
  );
}

export default TiptapDocumentoEditor;
