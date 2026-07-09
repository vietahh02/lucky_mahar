import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map } from 'rxjs';

interface WinnerResponse {
  winnerId: string;
}

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly http = inject(HttpClient);

  readonly participants = signal<string[]>([]);
  readonly targetWinners = signal(10);

  fetchWinner(eligibleParticipants: string[]): Observable<string> {
    return this.http
      .post<WinnerResponse>('/api/winner', { participants: eligibleParticipants })
      .pipe(map(res => res.winnerId));
  }
}
