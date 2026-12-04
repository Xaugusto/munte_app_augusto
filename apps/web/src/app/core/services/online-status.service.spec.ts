import { TestBed } from '@angular/core/testing';
import { OnlineStatusService } from './online-status.service';

describe('OnlineStatusService', () => {
  it('reflete navigator.onLine e reage aos eventos online/offline', () => {
    const original = Object.getOwnPropertyDescriptor(Navigator.prototype, 'onLine');
    Object.defineProperty(Navigator.prototype, 'onLine', { configurable: true, get: () => true });

    const service = TestBed.configureTestingModule({}).inject(OnlineStatusService);
    expect(service.online()).toBe(true);

    Object.defineProperty(Navigator.prototype, 'onLine', { configurable: true, get: () => false });
    window.dispatchEvent(new Event('offline'));
    expect(service.online()).toBe(false);

    window.dispatchEvent(new Event('online'));
    expect(service.online()).toBe(true);

    if (original) {
      Object.defineProperty(Navigator.prototype, 'onLine', original);
    }
  });
});
