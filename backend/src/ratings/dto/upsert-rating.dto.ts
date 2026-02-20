import { IsInt, IsString, Max, Min } from 'class-validator';

export class UpsertRatingDto {
  @IsString()
  storeId!: string;

  @IsInt()
  @Min(1)
  @Max(5)
  value!: number;
}
