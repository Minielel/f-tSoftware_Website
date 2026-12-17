
import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SiteViewModel } from './site.viewmodel';

/** Tracks completed navigations and releases the subscription on destruction. */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly navigation = inject(SiteViewModel);

  constructor() {
    // CSS scroll-padding reserves the sticky header for native and routed fragments.
    inject(Router)
      .events.pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe((event) => {
        if (event instanceof NavigationEnd) {
          this.navigation.setCurrentPath(event.urlAfterRedirects);
        }
      });
  }
}
