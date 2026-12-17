import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { Sessions } from './sessions';

describe('Sessions', () => {
  let component: Sessions;
  let fixture: ComponentFixture<Sessions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sessions],
    }).compileComponents();

    fixture = TestBed.createComponent(Sessions);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses the soap-making rates for group and personal sessions', () => {
    component.booking.session = 'Soap making';
    component.booking.sessionType = 'group';
    expect(component.fee).toBe(600);

    component.booking.sessionType = 'personal';
    expect(component.fee).toBe(1100);
  });

  it('uses the face-wash rates for every other session', () => {
    component.booking.session = 'Face wash making';
    component.booking.sessionType = 'group';
    expect(component.fee).toBe(500);

    component.booking.session = 'Candle making';
    component.booking.sessionType = 'personal';
    expect(component.fee).toBe(800);
  });

  it('creates a WhatsApp message with booking details only after payment confirmation', () => {
    vi.spyOn(window, 'open');
    component.booking.session = 'Soap making';
    component.booking.sessionType = 'personal';
    component.booking.fullName = 'Asha Sharma';
    component.booking.cityState = 'Chandigarh';
    component.booking.contactNumber = '9876543210';

    component.submitBooking();
    expect(component.whatsappLink).toBe('');
    expect(window.open).not.toHaveBeenCalled();

    component.confirmPayment();
    const message = new URL(component.whatsappLink).searchParams.get('text') ?? '';
    expect(component.whatsappLink).toContain('https://wa.me/');
    expect(message).toContain('Soap making');
    expect(message).toContain('Personal session');
    expect(message).toContain('₹1100');
    expect(message).toContain('Asha Sharma');
    expect(message).toContain('Chandigarh');
    expect(message).toContain('9876543210');
    expect(window.open).toHaveBeenCalledWith(component.whatsappLink, '_blank', 'noopener,noreferrer');
  });
});
