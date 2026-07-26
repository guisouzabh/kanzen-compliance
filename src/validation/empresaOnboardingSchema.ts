import { z } from 'zod';

export const empresaOnboardingSalvarSchema = z.object({
  empresa_id: z.number().int().positive({ message: 'Empresa é obrigatória' }),
  etapa_atual: z.string().min(1).max(50),
  respostas: z.record(z.string(), z.any()).optional().nullable()
});

export type EmpresaOnboardingSalvarInput = z.infer<typeof empresaOnboardingSalvarSchema>;

export const empresaOnboardingConcluirSchema = z.object({
  empresa_id: z.number().int().positive({ message: 'Empresa é obrigatória' }),
  respostas: z.record(z.string(), z.any())
});

export type EmpresaOnboardingConcluirInput = z.infer<typeof empresaOnboardingConcluirSchema>;
