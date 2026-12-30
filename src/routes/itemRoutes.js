import { Router } from 'express';
import { ItemController } from '../controllers/ItemController.js';

export function createItemRoutes(itemService) {
  const router = Router();
  const controller = new ItemController(itemService);

  router.post('/', controller.create);
  return router;
}
