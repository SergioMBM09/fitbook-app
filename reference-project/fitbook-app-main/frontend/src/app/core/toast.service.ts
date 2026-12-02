import { Injectable, signal } from '@angular/core';

export interface Toast { id: number; text: string; type: 'ok' | 'error'; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private nextId = 0;

  ok(text: string): void { this.add(text, 'ok'); }
  error(text: string): void { this.add(text, 'error'); }

  private add(text: string, type: Toast['type']): void {
    const id = ++this.nextId;
    this.toasts.update(list => [...list, { id, text, type }]);
    setTimeout(() => this.toasts.update(list => list.filter(t => t.id !== id)), 4000);
  }
}
