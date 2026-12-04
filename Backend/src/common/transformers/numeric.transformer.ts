import { ValueTransformer } from 'typeorm';

export class ColumnNumericTransformer implements ValueTransformer {
  to(data?: number | null): number | null {
    return data ?? null;
  }

  from(data?: string | number | null): number | null {
    if (data === null || data === undefined) {
      return null;
    }
    const parsed = typeof data === 'number' ? data : parseFloat(data);
    return Number.isNaN(parsed) ? null : parsed;
  }
}

