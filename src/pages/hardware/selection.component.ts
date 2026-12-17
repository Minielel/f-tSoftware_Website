import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteViewModel } from '../../site/site.viewmodel';

/** Displays the hardware selection view. */
@Component({
  selector: 'app-content-page',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './selection.component.html'
})
export class HardwareSelectionComponent {
  readonly navigation = inject(SiteViewModel);
}
