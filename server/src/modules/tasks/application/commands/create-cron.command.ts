export class CreateCronCommand {
  constructor(
    public readonly schedule: string,
    public readonly actionKey: string,
    public readonly description?: string,
  ) {}
}
