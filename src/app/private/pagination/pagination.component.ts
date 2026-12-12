import {
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent {

  @Input() page = 1;
  @Input() pageSize = 10;
  @Input() total = 0;
  @Input() pageSizeOptions: number[] = [5, 10, 20, 50];
  @Input() label = 'registros';

  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  get totalPages(): number {
    return Math.max(
      1,
      Math.ceil(this.total / Math.max(1, this.pageSize))
    );
  }

  get start(): number {
    if (this.total === 0) return 0;
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get end(): number {
    return Math.min(this.currentPage * this.pageSize, this.total);
  }

  get currentPage(): number {
    return Math.min(Math.max(1, this.page), this.totalPages);
  }

  get pages(): Array<number | string> {
    const total = this.totalPages;
    const current = this.currentPage;

    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const items: Array<number | string> = [1];

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) {
      items.push('...');
    }

    for (let i = start; i <= end; i++) {
      items.push(i);
    }

    if (end < total - 1) {
      items.push('...');
    }

    items.push(total);

    return items;
  }

  go(page: number | string): void {
    if (typeof page === 'string') return;

    const destino = Math.min(Math.max(1, page), this.totalPages);

    if (destino === this.page) return;

    this.page = destino;
    this.pageChange.emit(destino);
  }

  onPageSize(size: number): void {
    const nuevo = Number(size) || 10;

    this.pageSize = nuevo;
    this.page = 1;

    this.pageSizeChange.emit(nuevo);
    this.pageChange.emit(1);
  }

  trackByIndex(index: number): number {
    return index;
  }
}
