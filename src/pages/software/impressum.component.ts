import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteViewModel } from '../../site/site.viewmodel';

/** Displays the software impressum view. */
@Component({
  selector: 'app-content-page',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './impressum.component.html'
})
export class SoftwareImpressumComponent {
  readonly navigation = inject(SiteViewModel);
}
