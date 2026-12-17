import { Injectable, computed, inject, signal } from '@angular/core';
import { SITE_CONFIGURATION, SiteArea, validateOrigin } from './site.model';

/** Keeps the shared shell aware of its own site and current route. */
@Injectable({ providedIn: 'root' })
export class SiteViewModel {
  private readonly configuration = inject(SITE_CONFIGURATION);
  private readonly currentPathValue = signal('/');
  readonly currentPath = this.currentPathValue.asReadonly();
  readonly isSelectionPage = computed(() =>
    this.configuration.area === 'hardware' && ['/', '/index.html'].includes(this.currentPath().split('#')[0]!),
  );
  readonly hardwareOrigin = validateOrigin(this.configuration.hardwareOrigin);
  readonly softwareOrigin = validateOrigin(this.configuration.softwareOrigin);

  setCurrentPath(path: string): void {
    this.currentPathValue.set(path);
  }

  /** Same-area links remain local, including in the internal preview. */
  areaUrl(area: SiteArea, path = '/start.html'): string {
    if (area === this.configuration.area) return path;
    return `${area === 'hardware' ? this.hardwareOrigin : this.softwareOrigin}${path}`;
  }
}
