import { IsArray, IsOptional } from 'class-validator';

export class WhatsAppWebhookPayloadDto {
  @IsArray()
  @IsOptional()
  entry?: Array<{
    changes?: Array<{
      value?: {
        messages?: Array<{
          id?: string;
          from?: string;
          text?: { body?: string };
          type?: string;
        }>;
      };
    }>;
  }>;
}
