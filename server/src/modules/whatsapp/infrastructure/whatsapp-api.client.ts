import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class WhatsAppApiClient {
  private readonly logger = new Logger(WhatsAppApiClient.name);
  private readonly accessToken: string;
  private readonly phoneNumberId: string;

  constructor(configService: ConfigService) {
    this.accessToken = configService.get<string>('WHATSAPP_ACCESS_TOKEN') ?? '';
    this.phoneNumberId = configService.get<string>('WHATSAPP_PHONE_NUMBER_ID') ?? '';
  }

  async sendTextMessage(to: string, text: string): Promise<void> {
    if (!this.accessToken || !this.phoneNumberId) {
      this.logger.warn('Skipping WhatsApp send: token or phone number id not configured.');
      return;
    }

    const url = `https://graph.facebook.com/v21.0/${this.phoneNumberId}/messages`;

    await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: { body: text },
      }),
    });
  }
}
