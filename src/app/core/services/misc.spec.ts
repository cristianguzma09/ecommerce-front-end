import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { DiscountLabelPipe } from '../../shared/discount-label.pipe';
import { errorMessage } from './error-message';
import { NotificationService } from './notification.service';

describe('errorMessage', () => {
  it('usa el mensaje del backend', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: { status: 400, message: 'Stock insuficiente' },
    });
    expect(errorMessage(err)).toBe('Stock insuficiente');
  });

  it('prioriza los errores de validación por campo', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: { status: 400, message: 'Validación', errors: { price: 'debe ser mayor a 0' } },
    });
    expect(errorMessage(err)).toBe('price: debe ser mayor a 0');
  });

  it('detecta falta de conexión', () => {
    expect(errorMessage(new HttpErrorResponse({ status: 0 }))).toBe(
      'No hay conexión con el servidor',
    );
  });

  it('usa el mensaje por defecto', () => {
    expect(errorMessage(new Error('x'), 'fallback')).toBe('fallback');
    expect(errorMessage(new HttpErrorResponse({ status: 500, error: null }), 'fb')).toBe('fb');
  });
});

describe('NotificationService', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('agrega notificaciones y las oculta tras 5 segundos', () => {
    const s = TestBed.inject(NotificationService);
    s.success('ok');
    s.error('fallo');
    s.info('dato');
    expect(s.notifications().map((n) => n.type)).toEqual(['success', 'error', 'info']);
    s.dismiss(s.notifications()[0].id);
    expect(s.notifications().length).toBe(2);
    vi.advanceTimersByTime(5000);
    expect(s.notifications().length).toBe(0);
  });
});

describe('DiscountLabelPipe', () => {
  const pipe = new DiscountLabelPipe();

  it('traduce los códigos conocidos', () => {
    expect(pipe.transform('TIME_RANGE_10')).toBe('Rango de fechas (10%)');
    expect(pipe.transform('RANDOM_ORDER_50')).toBe('Pedido aleatorio (50%)');
    expect(pipe.transform('FREQUENT_CUSTOMER_5')).toBe('Cliente frecuente (+5%)');
  });

  it('devuelve el código desconocido tal cual y vacío para null', () => {
    expect(pipe.transform('OTRO')).toBe('OTRO');
    expect(pipe.transform(null)).toBe('');
  });
});
