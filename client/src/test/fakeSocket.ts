type Listener = (...args: unknown[]) => void;

export class FakeSocket {
  public readonly emitted: string[] = [];
  public disconnected = false;
  private readonly listeners = new Map<string, Listener[]>();

  public on(event: string, listener: Listener): this {
    this.listeners.set(event, [...(this.listeners.get(event) ?? []), listener]);
    return this;
  }

  public emit(event: string): this {
    this.emitted.push(event);
    return this;
  }

  public disconnect(): this {
    this.disconnected = true;
    return this;
  }

  public receive(event: string, ...args: unknown[]): void {
    for (const listener of this.listeners.get(event) ?? []) {
      listener(...args);
    }
  }
}
