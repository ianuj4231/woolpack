import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { errorHandler } from './middleware/errorHandler.js';
import { createItemRoutes } from './routes/itemRoutes.js';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

export function createApp({ itemService }) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.resolve(currentDirectory, '../public')));
  app.use('/api/items', createItemRoutes(itemService));
  app.use(errorHandler);
  return app;
}
