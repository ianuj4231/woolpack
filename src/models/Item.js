/** Application representation of an item persisted in the database. */
export class Item {
  constructor({ id, name, quantity }) {
    this.id = id;
    this.name = name;
    this.quantity = quantity;
  }
}
