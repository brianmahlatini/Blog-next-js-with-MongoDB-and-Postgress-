import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

export interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  rating: 'good' | 'needs-improvement' | 'poor';
}

class WebVitalsTracker {
  private static metrics: PerformanceMetric[] = [];
  private static initialized = false;

  static initialize() {
    if (this.initialized || typeof window === 'undefined') {
      return;
    }

    this.initialized = true;

    // Track Core Web Vitals
    getCLS((metric: any) => {
      this.recordMetric({
        name: 'CLS',
        value: metric.value,
        timestamp: Date.now(),
        rating: metric.rating as 'good' | 'needs-improvement' | 'poor'
      });
    });

    getFID((metric: any) => {
      this.recordMetric({
        name: 'FID',
        value: metric.value,
        timestamp: Date.now(),
        rating: metric.rating as 'good' | 'needs-improvement' | 'poor'
      });
    });

    getFCP((metric: any) => {
      this.recordMetric({
        name: 'FCP',
        value: metric.value,
        timestamp: Date.now(),
        rating: metric.rating as 'good' | 'needs-improvement' | 'poor'
      });
    });

    getLCP((metric: any) => {
      this.recordMetric({
        name: 'LCP',
        value: metric.value,
        timestamp: Date.now(),
        rating: metric.rating as 'good' | 'needs-improvement' | 'poor'
      });
    });

    getTTFB((metric: any) => {
      this.recordMetric({
        name: 'TTFB',
        value: metric.value,
        timestamp: Date.now(),
        rating: metric.rating as 'good' | 'needs-improvement' | 'poor'
      });
    });

    // Track additional performance metrics
    this.trackNavigationTiming();
    this.trackResourceTiming();
    this.trackPageVisibility();
  }

  private static recordMetric(metric: PerformanceMetric) {
    this.metrics.push(metric);
    console.log(`[Web Vitals] ${metric.name}: ${metric.value} (${metric.rating})`);

    // Send to analytics service in production
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'web_vitals', {
        event_category: 'Web Vitals',
        event_label: metric.name,
        value: Math.round(metric.value),
        custom_map: { dimension1: metric.rating }
      });
    }

    // Store in localStorage for debugging
    try {
      const stored = localStorage.getItem('web-vitals');
      const existing = stored ? JSON.parse(stored) : [];
      existing.push(metric);
      // Keep only last 50 metrics
      if (existing.length > 50) {
        existing.splice(0, existing.length - 50);
      }
      localStorage.setItem('web-vitals', JSON.stringify(existing));
    } catch (e) {
      // localStorage not available
    }
  }

  private static trackNavigationTiming() {
    if (typeof window === 'undefined') return;

    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

      if (navigation) {
        this.recordMetric({
          name: 'Page Load Time',
          value: navigation.loadEventEnd - navigation.fetchStart,
          timestamp: Date.now(),
          rating: (navigation.loadEventEnd - navigation.fetchStart) < 3000 ? 'good' : 'poor'
        });

        this.recordMetric({
          name: 'DOM Content Loaded',
          value: navigation.domContentLoadedEventEnd - navigation.fetchStart,
          timestamp: Date.now(),
          rating: (navigation.domContentLoadedEventEnd - navigation.fetchStart) < 2000 ? 'good' : 'poor'
        });
      }
    });
  }

  private static trackResourceTiming() {
    if (typeof window === 'undefined') return;

    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.duration > 1000) { // Only track slow resources
          this.recordMetric({
            name: 'Slow Resource',
            value: entry.duration,
            timestamp: Date.now(),
            rating: entry.duration < 2000 ? 'needs-improvement' : 'poor'
          });
        }
      }
    });

    try {
      observer.observe({ entryTypes: ['resource'] });
    } catch (e) {
      // PerformanceObserver not supported
    }
  }

  private static trackPageVisibility() {
    if (typeof window === 'undefined') return;

    let hiddenStart = 0;

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        hiddenStart = Date.now();
      } else if (hiddenStart > 0) {
        const hiddenTime = Date.now() - hiddenStart;
        this.recordMetric({
          name: 'Page Hidden Time',
          value: hiddenTime,
          timestamp: Date.now(),
          rating: hiddenTime < 30000 ? 'good' : 'needs-improvement'
        });
      }
    });
  }

  static getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  static getAverageRating(): 'good' | 'needs-improvement' | 'poor' {
    if (this.metrics.length === 0) return 'good';

    const ratings = this.metrics.map(m => m.rating);
    const goodCount = ratings.filter(r => r === 'good').length;
    const poorCount = ratings.filter(r => r === 'poor').length;

    if (poorCount > ratings.length * 0.3) return 'poor';
    if (goodCount > ratings.length * 0.7) return 'good';
    return 'needs-improvement';
  }

  static clearMetrics() {
    this.metrics = [];
  }
}

// Auto-initialize when script loads
if (typeof window !== 'undefined') {
  WebVitalsTracker.initialize();
}