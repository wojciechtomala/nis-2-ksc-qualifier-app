import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { RULES_VERSION, answersToSend, type Answers, type Report } from 'nis2-ksc-rules-engine';
import { Observable, map } from 'rxjs';
import { API } from '@shared/constants/api.constants';

@Service()
export class AssessmentService {
  private readonly http = inject(HttpClient);

  assess(answers: Answers, assessmentDate: string): Observable<Report> {
    return this.http
      .post<{ report: Report }>(API.assessment, {
        rulesVersion: RULES_VERSION,
        assessmentDate,
        answers: answersToSend(answers),
      })
      .pipe(map(({ report }) => report));
  }
}
