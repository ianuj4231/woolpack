import { Item } from '../models/Item.js';

export class ItemRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async create({ name, quantity }) {
    const [result] = await this.pool.execute(
      'INSERT INTO items (item_name, quantity) VALUES (?, ?)',
      [name, quantity],
    );

    return new Item({ id: result.insertId, name, quantity });
  }
}
