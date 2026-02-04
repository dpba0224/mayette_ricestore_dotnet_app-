import { Component, OnInit, OnDestroy, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BannerItem } from '../../../utils';
import { FeaturedProductService } from '../../../services';

@Component({
  selector: 'app-hero-banner',
  imports: [CommonModule, RouterLink],
  templateUrl: './hero-banner.html',
  styleUrl: './hero-banner.css',
})
export class HeroBanner implements OnInit, OnDestroy {
  currentIndex = signal(0);
  private intervalId: any;

  colors = ['banner-color1', 'banner-color2', 'banner-color3'];

  constructor(public featuredService: FeaturedProductService) {
    // Reset current index when banner items change
    effect(() => {
      const items = this.featuredService.bannerItems();
      if (this.currentIndex() >= items.length) {
        this.currentIndex.set(0);
      }
    });
  }

  get bannerLists(): BannerItem[] {
    return this.featuredService.bannerItems();
  }

  ngOnInit(): void {
    this.startAutoplay();
  }

  ngOnDestroy(): void {
    this.stopAutoplay();
  }

  startAutoplay(): void {
    this.intervalId = setInterval(() => {
      this.nextSlide();
    }, 4000);
  }

  stopAutoplay(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  nextSlide(): void {
    this.currentIndex.update(index =>
      index === this.bannerLists.length - 1 ? 0 : index + 1
    );
  }

  prevSlide(): void {
    this.currentIndex.update(index =>
      index === 0 ? this.bannerLists.length - 1 : index - 1
    );
  }

  goToSlide(index: number): void {
    this.currentIndex.set(index);
  }

  getColorClass(index: number): string {
    return this.colors[index % this.colors.length];
  }
}
