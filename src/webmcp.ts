import { INTAKE_ENUMS, INTAKE_LIMITS } from '../shared/intake.js';

interface WebMCPToolContext {
  registerTool: (tool: {
    name: string;
    description: string;
    inputSchema: Record<string, unknown>;
    execute: (input: Record<string, unknown>) => Promise<unknown>;
  }) => void;
}

declare global {
  interface Navigator {
    modelContext?: WebMCPToolContext;
  }
}

export const PREFILL_EVENT = 'nexo:prefill-intake';

const PREFILL_FIELDS = ['category', 'fullName', 'phone', 'email', 'city', 'briefDescription'] as const;

/**
 * Agents may only PREFILL the intake form. The data owner must review it, check the
 * consent box and press "Enviar" personally (Ley 1581: consent must be prior, express
 * and informed from the data owner, not from an agent).
 */
export function registerNexoWebMCP() {
  const context = navigator.modelContext;
  if (!context?.registerTool) return;

  context.registerTool({
    name: 'nexo_prefill_case_study',
    description:
      'Prellenar el formulario para solicitar el estudio inicial de un caso en NEXO Reclamaciones. ' +
      'No envía datos: la persona titular debe revisar, autorizar el tratamiento de datos y enviar el formulario ella misma.',
    inputSchema: {
      type: 'object',
      required: ['category'],
      properties: {
        category: { type: 'string', enum: INTAKE_ENUMS.category },
        fullName: { type: 'string', maxLength: INTAKE_LIMITS.fullName },
        phone: { type: 'string', maxLength: INTAKE_LIMITS.phone },
        email: { type: 'string', maxLength: INTAKE_LIMITS.email },
        city: { type: 'string', maxLength: INTAKE_LIMITS.city },
        briefDescription: { type: 'string', maxLength: INTAKE_LIMITS.briefDescription }
      }
    },
    execute: async (input) => {
      const prefill: Record<string, string> = {};
      for (const key of PREFILL_FIELDS) {
        const value = input[key];
        if (typeof value === 'string') prefill[key] = value.slice(0, INTAKE_LIMITS[key as keyof typeof INTAKE_LIMITS] ?? 64);
      }
      if (prefill.category && !INTAKE_ENUMS.category.includes(prefill.category)) delete prefill.category;
      window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail: prefill }));
      return {
        ok: true,
        submitted: false,
        message:
          'Formulario prellenado. Pide a la persona que revise los datos, autorice el tratamiento de datos y presione "Enviar".'
      };
    }
  });
}
