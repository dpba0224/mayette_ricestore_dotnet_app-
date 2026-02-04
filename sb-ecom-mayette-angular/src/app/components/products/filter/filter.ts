import { Component, Input, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { Category } from '../../../models';

@Component({
  selector: 'app-filter',
  imports: [CommonModule, FormsModule],
  templateUrl: './filter.html',
  styleUrl: './filter.css',
})
export class Filter implements OnInit, OnDestroy {
  @Input() categories: Category[] = [];

  category = signal('all');
  sortOrder = signal<'asc' | 'desc'>('asc');
  searchTerm = signal('');

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Initialize from query params
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.category.set(params['category'] || 'all');
      this.sortOrder.set(params['sortby'] || 'asc');
      this.searchTerm.set(params['keyword'] || '');
    });

    // Debounce search input
    this.searchSubject.pipe(
      debounceTime(700),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(term => {
      this.updateSearchParam(term);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearchChange(term: string): void {
    this.searchSubject.next(term);
  }

  private updateSearchParam(term: string): void {
    const queryParams = { ...this.route.snapshot.queryParams };

    if (term) {
      queryParams['keyword'] = term;
    } else {
      delete queryParams['keyword'];
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: queryParams
    });
  }

  onCategoryChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    const queryParams = { ...this.route.snapshot.queryParams };

    if (value === 'all') {
      delete queryParams['category'];
    } else {
      queryParams['category'] = value;
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: queryParams
    });
  }

  toggleSortOrder(): void {
    const newOrder = this.sortOrder() === 'asc' ? 'desc' : 'asc';
    this.sortOrder.set(newOrder);

    const queryParams = { ...this.route.snapshot.queryParams, sortby: newOrder };
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: queryParams
    });
  }

  clearFilters(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {}
    });
  }
}
