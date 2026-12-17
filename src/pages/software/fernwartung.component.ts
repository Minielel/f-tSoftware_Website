import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteViewModel } from '../../site/site.viewmodel';

/** Displays the software fernwartung view. */
@Component({
  selector: 'app-content-page',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fernwartung.component.html'
})
export class SoftwareFernwartungComponent {
  readonly navigation = inject(SiteViewModel);
}
