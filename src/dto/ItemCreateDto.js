/** Request data transferred from the HTTP boundary to the service. */
export class ItemCreateDto {
  constructor(input = {}) {
    this.name = input?.name;
    this.quantity = input?.quantity;
  }
}
