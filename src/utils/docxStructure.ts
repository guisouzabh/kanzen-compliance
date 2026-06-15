import fs from 'fs';
import zlib from 'zlib';

export interface DocxHeading {
  nivel: number;
  texto: string;
  estilo: string;
  ordem: number;
}

export interface DocxStructure {
  titulos: DocxHeading[];
  totalTitulos: number;
}

type ZipEntry = {
  compressionMethod: number;
  compressedSize: number;
  fileName: string;
  localHeaderOffset: number;
  uncompressedSize: number;
};

type DocxStyleInfo = {
  nome?: string;
  outlineLevel?: number;
};

function decodeXml(value: string) {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function normalizarEstiloTitulo(styleId: string) {
  return styleId
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function obterNivelTitulo(styleId: string, styleInfo?: DocxStyleInfo) {
  if (typeof styleInfo?.outlineLevel === 'number') {
    return styleInfo.outlineLevel + 1;
  }

  const normalizado = normalizarEstiloTitulo(`${styleId} ${styleInfo?.nome ?? ''}`);
  const match = normalizado.match(/(?:heading|titulo|ttulo)([1-6])/);
  if (match) return Number(match[1]);

  const tokens = normalizado.split(/[^a-z0-9]+/).filter(Boolean);
  if (tokens.some((token) => ['title', 'titulo', 'ttulo'].includes(token))) return 1;
  if (tokens.some((token) => ['subtitle', 'subtitulo', 'subttulo'].includes(token))) return 2;

  return null;
}

function readZipEntries(buffer: Buffer): ZipEntry[] {
  const endSignature = 0x06054b50;
  let endOffset = -1;

  for (let offset = buffer.length - 22; offset >= 0; offset -= 1) {
    if (buffer.readUInt32LE(offset) === endSignature) {
      endOffset = offset;
      break;
    }
  }

  if (endOffset < 0) {
    throw new Error('Arquivo DOCX inválido: diretório ZIP não encontrado');
  }

  const totalEntries = buffer.readUInt16LE(endOffset + 10);
  const centralDirectoryOffset = buffer.readUInt32LE(endOffset + 16);
  const entries: ZipEntry[] = [];
  let offset = centralDirectoryOffset;

  for (let index = 0; index < totalEntries; index += 1) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) {
      throw new Error('Arquivo DOCX inválido: entrada ZIP corrompida');
    }

    const compressionMethod = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const uncompressedSize = buffer.readUInt32LE(offset + 24);
    const fileNameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const localHeaderOffset = buffer.readUInt32LE(offset + 42);
    const fileName = buffer.toString('utf8', offset + 46, offset + 46 + fileNameLength);

    entries.push({
      compressionMethod,
      compressedSize,
      fileName,
      localHeaderOffset,
      uncompressedSize
    });

    offset += 46 + fileNameLength + extraLength + commentLength;
  }

  return entries;
}

function readZipEntry(buffer: Buffer, fileName: string) {
  const entry = readZipEntries(buffer).find((item) => item.fileName === fileName);
  if (!entry) return null;

  const localOffset = entry.localHeaderOffset;
  if (buffer.readUInt32LE(localOffset) !== 0x04034b50) {
    throw new Error('Arquivo DOCX inválido: cabeçalho local ZIP corrompido');
  }

  const fileNameLength = buffer.readUInt16LE(localOffset + 26);
  const extraLength = buffer.readUInt16LE(localOffset + 28);
  const dataStart = localOffset + 30 + fileNameLength + extraLength;
  const compressedData = buffer.subarray(dataStart, dataStart + entry.compressedSize);

  if (entry.compressionMethod === 0) return compressedData;
  if (entry.compressionMethod === 8) return zlib.inflateRawSync(compressedData);

  throw new Error(`Método de compressão DOCX não suportado: ${entry.compressionMethod}`);
}

function extractParagraphText(paragraphXml: string) {
  const texts = [...paragraphXml.matchAll(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g)].map((match) =>
    decodeXml(match[1])
  );

  return texts
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

function readStyleMap(buffer: Buffer) {
  const stylesXmlBuffer = readZipEntry(buffer, 'word/styles.xml');
  const styles = new Map<string, DocxStyleInfo>();
  if (!stylesXmlBuffer) return styles;

  const stylesXml = stylesXmlBuffer.toString('utf8');
  const styleMatches = stylesXml.matchAll(/<w:style\b[\s\S]*?<\/w:style>/g);

  for (const styleMatch of styleMatches) {
    const styleXml = styleMatch[0];
    const idMatch = styleXml.match(/w:styleId="([^"]+)"/);
    if (!idMatch) continue;

    const nameMatch = styleXml.match(/<w:name\b[^>]*w:val="([^"]+)"/);
    const outlineMatch = styleXml.match(/<w:outlineLvl\b[^>]*w:val="(\d+)"/);

    styles.set(idMatch[1], {
      nome: nameMatch ? decodeXml(nameMatch[1]) : undefined,
      outlineLevel: outlineMatch ? Number(outlineMatch[1]) : undefined
    });
  }

  return styles;
}

export function extrairEstruturaDocx(filePath: string): DocxStructure {
  const buffer = fs.readFileSync(filePath);
  const documentXmlBuffer = readZipEntry(buffer, 'word/document.xml');

  if (!documentXmlBuffer) {
    throw new Error('Arquivo DOCX inválido: word/document.xml não encontrado');
  }

  const documentXml = documentXmlBuffer.toString('utf8');
  const styleMap = readStyleMap(buffer);
  const titulos: DocxHeading[] = [];
  const paragraphMatches = documentXml.matchAll(/<w:p\b[\s\S]*?<\/w:p>/g);

  for (const paragraphMatch of paragraphMatches) {
    const paragraphXml = paragraphMatch[0];
    const styleMatch = paragraphXml.match(/<w:pStyle\b[^>]*w:val="([^"]+)"/);
    if (!styleMatch) continue;

    const estilo = styleMatch[1];
    const styleInfo = styleMap.get(estilo);
    const nivel = obterNivelTitulo(estilo, styleInfo);
    if (!nivel) continue;

    const texto = extractParagraphText(paragraphXml);
    if (!texto) continue;

    titulos.push({
      nivel,
      texto,
      estilo: styleInfo?.nome ?? estilo,
      ordem: titulos.length + 1
    });
  }

  return {
    titulos,
    totalTitulos: titulos.length
  };
}
