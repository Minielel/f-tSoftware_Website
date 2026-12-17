import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';


/** Displays the hardware support view. */
@Component({
  selector: 'app-content-page',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './support.component.html'
})
export class HardwareSupportComponent {

}
