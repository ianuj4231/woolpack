import { z } from 'zod';

export const createItemSchema = z.object({
  name: z.string({ error: 'Item name is required.' })
    .trim()
    .min(1, 'Item name cannot be empty.')
    .max(255, 'Item name must be 255 characters or fewer.'),
  quantity: z.number({
    error: (issue) => issue.input === undefined
      ? 'Quantity is required.'
      : 'Quantity must be a number.',
  })
    .int('Quantity must be a whole number.')
    .positive('Quantity must be greater than zero.')
    .max(4294967295, 'Quantity exceeds the maximum supported value.'),
});
