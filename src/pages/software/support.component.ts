import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteViewModel } from '../../site/site.viewmodel';

/** Displays the software support view. */
@Component({
  selector: 'app-content-page',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './support.component.html'
})
export class SoftwareSupportComponent {
  readonly navigation = inject(SiteViewModel);
}
