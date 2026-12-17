import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';


/** Displays the hardware impressum view. */
@Component({
  selector: 'app-content-page',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './impressum.component.html'
})
export class HardwareImpressumComponent {

}
