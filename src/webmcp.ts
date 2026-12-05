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

export function registerNexoWebMCP() {
  const context = navigator.modelContext;
  if (!context?.registerTool) return;

  context.registerTool({
    name: 'nexo_request_orientation',
    description: 'Registrar una solicitud preliminar de orientación de NEXO Reclamaciones con consentimiento explícito del usuario.',
    inputSchema: {
      type: 'object',
      required: ['category', 'fullName', 'phone', 'city', 'briefDescription', 'privacyConsent'],
      properties: {
        category: { type: 'string', enum: ['vehiculos', 'propiedades', 'negocios', 'lesiones', 'otros'] },
        fullName: { type: 'string', minLength: 3 },
        phone: { type: 'string', minLength: 7 },
        city: { type: 'string', minLength: 2 },
        briefDescription: { type: 'string', minLength: 15 },
        privacyConsent: { type: 'boolean', const: true }
      }
    },
    execute: async (input) => {
      const response = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
      });
      return response.json();
    }
  });
}

