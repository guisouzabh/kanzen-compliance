import { z } from 'zod';

const dataRegex = /^\d{4}-\d{2}-\d{2}$/;

export const atividadeSchema = z.object({
  titulo: z.string().min(1, 'Título é obrigatório'),
  descricao: z.string().max(2000, 'Descrição muito longa').optional().nullable(),
  status: z
    .enum(['PLANEJADA', 'EM_ANDAMENTO', 'CONCLUIDA', 'IMPEDIDA'])
    .optional()
    .default('PLANEJADA'),
  problema: z.boolean().optional().default(false),
  prazo: z.string().regex(dataRegex, 'Prazo inválido').optional().nullable(),
  responsavel_id: z.number().int().positive().optional().nullable()
});

export type AtividadeInput = z.infer<typeof atividadeSchema>;
