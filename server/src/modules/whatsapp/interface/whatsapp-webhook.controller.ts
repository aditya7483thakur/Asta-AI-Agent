import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { WebhookVerificationGuard } from '@common/guards/webhook-verification.guard';
import { ProcessMessageUseCase } from '@modules/tasks/application/process-message.use-case';
import { WhatsAppWebhookPayloadDto } from './dto/webhook-payload.dto';

@Controller('webhook')
@UseGuards(WebhookVerificationGuard)
export class WhatsAppWebhookController {
  constructor(private readonly processMessageUseCase: ProcessMessageUseCase) {}

  @Get()
  verifyWebhook(@Query('hub.challenge') challenge: string): string {
    return challenge ?? '';
  }

  @Post()
  async receiveWebhook(@Body() payload: WhatsAppWebhookPayloadDto): Promise<{ received: boolean }> {
    const incomingMessage = payload.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    const message = incomingMessage?.text?.body?.trim();
    const from = incomingMessage?.from;

    if (!message || !from) {
      return { received: true };
    }

    await this.processMessageUseCase.execute({
      from,
      message,
      whatsappMessageId: incomingMessage?.id,
    });

    return { received: true };
  }
}
