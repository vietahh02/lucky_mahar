import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SessionService } from '../session.service';

@Component({
  selector: 'app-lobby',
  templateUrl: './lobby.component.html',
  styleUrl: './lobby.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.exiting]': 'isExiting()',
  },
})
export class LobbyComponent implements OnInit {
  private readonly sessionService = inject(SessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private eventId: number | null = null;

  readonly participants = signal<string[]>([]);
  readonly targetWinners = signal(10);
  readonly isLoading = signal(true);
  readonly hasError = signal(false);
  readonly errorMessage = signal('Không thể tải danh sách người tham gia.');
  readonly isExiting = signal(false);

  readonly canStart = computed(
    () =>
      !this.isLoading() &&
      !this.hasError() &&
      this.participants().length > 0 &&
      !this.isExiting()
  );

  readonly skeletonItems = Array.from({ length: 30 }, (_, i) => i);

  readonly summaryText = computed(() => {
    const t = this.targetWinners();
    const p = this.participants().length;
    return p > 0 ? `Chọn ${t} người thắng từ ${p} người tham gia` : '';
  });

  ngOnInit(): void {
    const raw = this.route.snapshot.queryParamMap.get('eventId');
    const parsed = raw ? Number(raw) : NaN;

    if (!raw || !Number.isFinite(parsed)) {
      this.errorMessage.set(
        'Thiếu eventId trên đường dẫn. Vui lòng mở lại link dạng /lobby?eventId=...'
      );
      this.hasError.set(true);
      this.isLoading.set(false);
      return;
    }

    this.eventId = parsed;
    this.fetchParticipants();
  }

  private fetchParticipants(): void {
    if (this.eventId === null) return;
    this.isLoading.set(true);
    this.hasError.set(false);

    this.sessionService.fetchTop30(this.eventId).subscribe({
      next: names => {
        this.participants.set(names);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Không thể tải danh sách người tham gia.');
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  retry(): void {
    this.fetchParticipants();
  }

  increment(): void {
    // Server luon quay dung 10 nguoi thang (MAX_WINNERS), khong the vuot qua.
    const max = Math.min(this.participants().length, 10);
    this.targetWinners.update(v => Math.min(v + 1, max));
  }

  decrement(): void {
    this.targetWinners.update(v => Math.max(v - 1, 1));
  }

  startSession(): void {
    if (!this.canStart() || this.eventId === null) return;
    this.sessionService.eventId.set(this.eventId);
    this.sessionService.participants.set(this.participants());
    this.sessionService.targetWinners.set(this.targetWinners());
    this.isExiting.set(true);

    setTimeout(() => {
      this.router.navigate(['/lucky-wheel']);
    }, 380);
  }
}
