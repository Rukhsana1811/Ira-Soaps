import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Product } from '../../product';
import { Products } from '../../products';
import { WhatsappHelper } from '../../whatsapp-helper';

@Component({
  imports: [CommonModule],
  selector: 'app-soaps',
  styleUrl: './soaps.sass',
  templateUrl: './soaps.html',
})
export class Soaps {
  readonly soaps: Products[];

  constructor(
    private readonly product: Product,
    private readonly whatsapp: WhatsappHelper
  ) {
    this.soaps = this.product.getByCategory('soaps');
  }

  enquiryLink(soap: Products): string {
    return this.whatsapp.productEnquiryLink(soap.name, soap.price);
  }
}
