export class CreateReminderCommand {
  constructor(
    public readonly task: string,
    public readonly scheduledAt: Date,
    public readonly whatsappMessageId?: string,
  ) {}
}
