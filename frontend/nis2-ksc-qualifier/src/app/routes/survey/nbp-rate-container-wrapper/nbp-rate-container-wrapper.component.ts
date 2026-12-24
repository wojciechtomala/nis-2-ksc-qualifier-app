import { Component, computed, effect, inject, linkedSignal } from '@angular/core';
import { formatDate } from 'nis2-ksc-rules-engine';
import { NbpRateService } from '@shared/services/nbp-rate.service';
import { SurveyStore } from '@shared/store/survey.store';
import { NbpRateContainerComponent } from '../nbp-rate-container/nbp-rate-container.component';

@Component({
  imports: [NbpRateContainerComponent],
  selector: 'app-nbp-rate-container-wrapper',
  templateUrl: './nbp-rate-container-wrapper.component.html',
})
export class NbpRateContainerWrapperComponent {
  private readonly store = inject(SurveyStore);

  protected readonly date = this.store.balanceDate;
  private readonly requestedDate = linkedSignal<string | null, string | null>({
    source: this.date,
    computation: () => null,
  });
  protected readonly rate = inject(NbpRateService).rateOn(this.requestedDate);
  protected readonly message = computed(() => {
    if (this.date() === null) return 'Najpierw podaj dzień bilansowy w pytaniu H3.';
    if (!this.rate.hasValue()) return this.rate.error()?.message ?? '';
    const { tableDate, tableNumber } = this.rate.value();
    return `Tabela ${tableNumber} z ${formatDate(tableDate)}`;
  });

  constructor() {
    effect(() => {
      if (this.rate.hasValue()) this.store.fillEuroRate(this.rate.value().rate);
    });
  }

  protected load(): void {
    if (!this.rate.reload()) this.requestedDate.set(this.date());
  }
}
