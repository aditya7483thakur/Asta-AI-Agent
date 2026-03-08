import { IsObject, IsOptional, IsString } from 'class-validator';

export class ParsedIntentDto {
  @IsString()
  tool!: string;

  @IsObject()
  parameters!: Record<string, unknown>;

  @IsOptional()
  @IsString()
  message?: string;
}
