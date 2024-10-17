class PartDto {
  id: number;
}
export class Part_listDto {
  purchase_status_id: number;
  description: string;
  partIds: PartDto[];
}
