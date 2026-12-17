import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UpiPaymentRequest, UpiService } from '../../upi.service';
import { WhatsappHelper } from '../../whatsapp-helper';

@Component({
  imports: [CommonModule, FormsModule, RouterLink],
  selector: 'app-sessions',
  styleUrl: './sessions.scss',
  templateUrl: './sessions.html',
})
export class Sessions {
  readonly sessionOptions = [
    'Soap making',
    'Face wash making',
    'Shower gel making',
    'Hand wash making',
    'Shampoo making',
    'Concrete art making',
    'Candle making'
  ];

  readonly booking = {
    session: '',
    sessionType: 'group' as 'group' | 'personal',
    fullName: '',
    cityState: '',
    contactNumber: ''
  };
  paymentRequest?: UpiPaymentRequest;
  whatsappLink = '';
  submitted = false;
  paymentConfirmed = false;

  constructor(
    private readonly upiService: UpiService,
    private readonly whatsappHelper: WhatsappHelper
  ) {}

  get fee(): number {
    if (!this.booking.session) return 0;
    const isSoapMaking = this.booking.session === 'Soap making';
    if (this.booking.sessionType === 'group') return isSoapMaking ? 600 : 500;
    return isSoapMaking ? 1100 : 800;
  }

  validateContactNumber(value: string): void {
    this.booking.contactNumber = value.replace(/\D/g, '').slice(0, 10);
  }

  submitBooking(): void {
    const { session, sessionType, fullName, cityState, contactNumber } = this.booking;
    if (!session || !fullName.trim() || !cityState.trim() || !/^\d{10}$/.test(contactNumber)) return;

    const typeLabel = sessionType === 'group' ? 'Group session' : 'Personal session';
    const product = { name: `${session} - ${typeLabel}`, price: this.fee, size: 'Online session' };
    this.paymentRequest = this.upiService.createPaymentRequest(product, this.fee);
    this.whatsappLink = '';
    this.paymentConfirmed = false;
    this.submitted = true;
  }

  confirmPayment(): void {
    if (!this.paymentRequest) return;

    const { session, sessionType, fullName, cityState, contactNumber } = this.booking;
    const typeLabel = sessionType === 'group' ? 'Group session' : 'Personal session';
    const message = [
      'Hi Ira Soaps! I have completed payment and would like to confirm my making session booking.',
      `Session: ${session}`,
      `Session type: ${typeLabel}`,
      `Amount paid: ₹${this.paymentRequest.amount}`,
      `Payment reference: ${this.paymentRequest.orderId}`,
      `Full name: ${fullName.trim()}`,
      `City / State: ${cityState.trim()}`,
      `Contact number: ${contactNumber}`
    ].join('\n');
    this.whatsappLink = this.whatsappHelper.link(message);
    this.paymentConfirmed = true;
    window.open(this.whatsappLink, '_blank', 'noopener,noreferrer');
  }

  bookAnotherSession(): void {
    this.submitted = false;
    this.paymentConfirmed = false;
    this.paymentRequest = undefined;
    this.whatsappLink = '';
    this.booking.session = '';
    this.booking.sessionType = 'group';
    this.booking.fullName = '';
    this.booking.cityState = '';
    this.booking.contactNumber = '';
  }
}
