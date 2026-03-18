import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';
import { readFileSync } from 'fs';
import { join } from 'path';

function loadSwaggerSpec(): object {
  try {
    const path = join(process.cwd(), 'swagger-output.json');
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    console.warn('Swagger file not found. Run: npm run swagger:generate');
    return {
      openapi: '3.0.0',
      info: { title: 'Gench API', version: 'v1', description: 'Run npm run swagger:generate to generate docs.' },
      paths: {},
    };
  }
}

export const swaggerSpec = loadSwaggerSpec();

export function setupSwagger(app: Express): void {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Gench API',
  }));
}



