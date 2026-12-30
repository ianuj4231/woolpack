export class ItemValidationError extends Error {
  constructor(details) {
    super('Please correct the item details and try again.');
    this.name = 'ItemValidationError';
    this.details = details;
  }
}
