import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../environments/environment';

interface BaseResponse<T> {
  requestId: string;
  errorCode: string;
  message: string;
  timestamp: number;
  result: T;
}

interface RankDrawResultDto {
  rank: number;
  playerId: number;
  username: string | null;
  msisdn: string | null;
}

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly http = inject(HttpClient);

  readonly participants = signal<string[]>([]);
  readonly targetWinners = signal(10);
  /** ID event đang quay — set từ query param ?eventId=... ở màn Lobby. */
  readonly eventId = signal<number | null>(null);

  /** Top 30 BXH của event đã kết thúc — dùng để dựng danh sách người tham gia vòng quay. */
  fetchTop30(eventId: number): Observable<string[]> {
    return this.http
      .get<BaseResponse<RankDrawResultDto[]>>(
        `${environment.baseUrl.MAHAR}/game/events/rank-draw/top30`,
        { params: { eventId } }
      )
      .pipe(map(res => res.result.map(displayName)));
  }

  /** Quay 1 người thắng tiếp theo trong top 30 chưa trúng — server tự chọn ngẫu nhiên. */
  revealNext(): Observable<string> {
    const eventId = this.eventId();
    return this.http
      .post<BaseResponse<RankDrawResultDto>>(
        `${environment.baseUrl.MAHAR}/internal/events/${eventId}/rank-draw/reveal`,
        {}
      )
      .pipe(map(res => displayName(res.result)));
  }
}

function displayName(dto: RankDrawResultDto): string {
  return dto.username?.trim() || dto.msisdn?.trim() || `Player_${dto.playerId}`;
}
