export type EventHandler = (...args: any[]) => void;

class EventBus {
  private events: { [eventName: string]: EventHandler[] } = {};

  subscribe(eventName: string, handler: EventHandler): void {
    if (!this.events[eventName]) {
      this.events[eventName] = [];
    }
    this.events[eventName].push(handler);
  }

  unsubscribe(eventName: string, handler: EventHandler): void {
    if (this.events[eventName]) {
      this.events[eventName] = this.events[eventName].filter(
        (eventHandler) => eventHandler !== handler
      );
    }
  }

  emit(eventName: string, ...args: any[]): void {
    if (this.events[eventName]) {
      this.events[eventName].forEach((handler) => handler(...args));
    }
  }
}

export const eventBus = new EventBus();