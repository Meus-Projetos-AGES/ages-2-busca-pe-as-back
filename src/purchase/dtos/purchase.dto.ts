
class PartDto {
  id: number;
}
export class PurchaseDto {
  purchase_status_id: number;
  description: string;
  partIds: PartDto[];
}
