import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { Pagination } from '../../../models';

@Component({
  selector: 'app-paginations',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './paginations.html',
  styleUrl: './paginations.css',
})
export class Paginations implements OnInit {
  // Legacy inputs for backwards compatibility
  @Input() numberOfPage: number = 0;
  @Input() totalProducts: number = 0;

  // New pagination input
  @Input() pagination: Pagination | null = null;

  // Output for programmatic page changes
  @Output() pageChange = new EventEmitter<number>();

  currentPage: number = 1;

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.currentPage = params['page'] ? Number(params['page']) : 1;
    });
  }

  get pages(): number[] {
    const totalPages = this.pagination?.totalPages || this.numberOfPage;
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  get totalPages(): number {
    return this.pagination?.totalPages || this.numberOfPage;
  }

  get effectiveCurrentPage(): number {
    return this.pagination ? (this.pagination.pageNumber + 1) : this.currentPage;
  }

  onPageClick(page: number): void {
    if (this.pageChange.observed) {
      // If pageChange output is being used, emit the event (0-indexed for API)
      this.pageChange.emit(page - 1);
    } else {
      // Otherwise use router navigation (legacy behavior)
      const queryParams = { ...this.route.snapshot.queryParams, page: page.toString() };
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: queryParams,
        queryParamsHandling: 'merge'
      });
    }
  }

  goToPrevious(): void {
    const current = this.effectiveCurrentPage;
    if (current > 1) {
      this.onPageClick(current - 1);
    }
  }

  goToNext(): void {
    const current = this.effectiveCurrentPage;
    if (current < this.totalPages) {
      this.onPageClick(current + 1);
    }
  }
}
