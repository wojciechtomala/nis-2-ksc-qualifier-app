import { Service, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import type { Confirmation } from '@shared/models/confirmation.model';
import { ConfirmationModalComponent } from '@shared/ui/modals/confirmation-modal/confirmation-modal.component';

@Service()
export class ConfirmationService {
  private readonly dialog = inject(MatDialog);

  async confirm(confirmation: Confirmation): Promise<boolean> {
    const modal = this.dialog.open<ConfirmationModalComponent, Confirmation, boolean>(
      ConfirmationModalComponent,
      {
        data: confirmation,
        maxWidth: 480,
      },
    );
    return (await firstValueFrom(modal.afterClosed())) === true;
  }
}
