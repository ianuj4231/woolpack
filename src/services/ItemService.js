import { ItemValidationError } from '../errors/ItemValidationError.js';
import { createItemSchema } from '../schemas/createItemSchema.js';

export class ItemService {
  constructor(itemRepository) {
    this.itemRepository = itemRepository;
  }

  async create(itemCreateDto) {
    const result = createItemSchema.safeParse(itemCreateDto);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'request',
        message: issue.message,
      }));
      throw new ItemValidationError(details);
    }

    return this.itemRepository.create(result.data);
  }
}
