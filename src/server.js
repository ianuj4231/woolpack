import 'dotenv/config';
import { createApp } from './app.js';
import { initializeDatabase, pool } from './database.js';
import { ItemRepository } from './repositories/ItemRepository.js';
import { ItemService } from './services/ItemService.js';

const port = Number(process.env.PORT || 3000);
const itemRepository = new ItemRepository(pool);
const itemService = new ItemService(itemRepository);
const app = createApp({ itemService });

try {
  await initializeDatabase();
  app.listen(port, () => {
    console.log(`Inventory app listening at http://localhost:${port}`);
  });
} catch (error) {
  console.error('Could not connect to MySQL. Check the local database and .env settings.', error.message);
  process.exitCode = 1;
  await pool.end();
}
