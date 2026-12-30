import { ItemCreateDto } from '../dto/ItemCreateDto.js';

export class ItemController {
  constructor(itemService) {
    this.itemService = itemService;
  }

  create = async (req, res, next) => {
    try {
      const itemCreateDto = new ItemCreateDto(req.body);
      const item = await this.itemService.create(itemCreateDto);

      res.status(201).json({
        message: 'Item created successfully.',
        item,
      });
    } catch (error) {
      next(error);
    }
  };
}
