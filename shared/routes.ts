import { z } from 'zod';
import { insertConfigurationSchema, configurations, node_health_history } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
};

export const api = {
  configurations: {
    list: {
      method: 'GET' as const,
      path: '/api/configurations' as const,
      responses: {
        200: z.array(z.custom<typeof configurations.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/configurations' as const,
      input: insertConfigurationSchema,
      responses: {
        201: z.custom<typeof configurations.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/configurations/:id' as const,
      responses: {
        200: z.custom<typeof configurations.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/configurations/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  rpc: {
    status: {
      method: 'GET' as const,
      path: '/api/rpc/status' as const,
      input: z.object({ network: z.enum(['mainnet', 'sepolia']) }).optional(),
      responses: {
        200: z.object({
          blockNumber: z.string(),
          gasPrice: z.string(),
          timestamp: z.string(),
          network: z.string(),
          latency: z.number(),
          isHealthy: z.boolean(),
        }),
      },
    },
    history: {
      method: 'GET' as const,
      path: '/api/rpc/history' as const,
      input: z.object({ network: z.enum(['mainnet', 'sepolia']) }).optional(),
      responses: {
        200: z.array(z.custom<typeof node_health_history.$inferSelect>()),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
