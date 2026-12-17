import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteViewModel } from '../../site/site.viewmodel';

/** Displays the software index view. */
@Component({
  selector: 'app-content-page',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './index.component.html'
})
export class SoftwareIndexComponent {
  readonly navigation = inject(SiteViewModel);
}
