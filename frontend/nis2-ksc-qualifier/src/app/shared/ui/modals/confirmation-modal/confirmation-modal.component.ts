import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import type { Confirmation } from '@shared/models/confirmation.model';

@Component({
  imports: [MatButton, MatDialogModule],
  selector: 'app-confirmation-modal',
  templateUrl: './confirmation-modal.component.html',
})
export class ConfirmationModalComponent {
  protected readonly confirmation = inject<Confirmation>(MAT_DIALOG_DATA);
}
