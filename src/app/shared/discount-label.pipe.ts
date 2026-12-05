import { Pipe, PipeTransform } from '@angular/core';

const LABELS: Record<string, string> = {
  TIME_RANGE_10: 'Rango de fechas (10%)',
  RANDOM_ORDER_50: 'Pedido aleatorio (50%)',
  FREQUENT_CUSTOMER_5: 'Cliente frecuente (+5%)',
};

/** Traduce los códigos de descuento del backend a texto legible. */
@Pipe({ name: 'discountLabel' })
export class DiscountLabelPipe implements PipeTransform {
  transform(code: string | null | undefined): string {
    if (!code) {
      return '';
    }
    return LABELS[code] ?? code;
  }
}
