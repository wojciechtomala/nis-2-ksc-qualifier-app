import { Component } from '@angular/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import { LAW_AS_OF } from 'nis2-ksc-rules-engine';
import { APP_NAME } from '@shared/constants/app.constants';
import { PolishDatePipe } from '@shared/pipes/polish-date.pipe';

@Component({
  imports: [FaIconComponent, PolishDatePipe],
  selector: 'app-header-container',
  styleUrl: './header-container.component.scss',
  templateUrl: './header-container.component.html',
})
export class HeaderContainerComponent {
  protected readonly icon = faShieldHalved;
  protected readonly lawAsOf = LAW_AS_OF;
  protected readonly title = APP_NAME;
}
