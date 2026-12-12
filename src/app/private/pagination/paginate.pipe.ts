import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'paginate' })
export class PaginatePipe implements PipeTransform {

  transform<T>(
    items: T[] | null | undefined,
    page: number = 1,
    pageSize: number = 10
  ): T[] {
    if (!items || items.length === 0) {
      return [];
    }

    const size = Math.max(1, Number(pageSize) || 10);
    const totalPages = Math.max(1, Math.ceil(items.length / size));
    const current = Math.min(
      Math.max(1, Number(page) || 1),
      totalPages
    );
    const start = (current - 1) * size;

    return items.slice(start, start + size);
  }
}
