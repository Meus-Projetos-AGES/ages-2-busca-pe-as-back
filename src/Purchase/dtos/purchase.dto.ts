//import { IsArray, IsInt, IsString, ValidateNested } from 'class-validator';

class PartDto {
  //@IsInt()
  id: number;
}
export class PurchaseDto {
  //@IsInt()
  purchase_status_id: number;
  //@IsString()
  description: string;
  //@IsArray()
  //@ValidateNested({ each: true })
  partIds: PartDto[];
}
