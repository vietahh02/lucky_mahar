import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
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

  readonly participants = signal<string[]>([]);
  readonly targetWinners = signal(10);
  readonly isLoading = signal(true);
  readonly hasError = signal(false);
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
    this.fetchParticipants();
  }

  private fetchParticipants(): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    // Simulated API call — replace with real HttpClient call
    setTimeout(() => {
      const names = Array.from(
        { length: 30 },
        (_, i) => `User_${String(i + 1).padStart(2, '0')}`
      );
      this.participants.set(names);
      this.isLoading.set(false);
    }, 1800);
  }

  retry(): void {
    this.fetchParticipants();
  }

  increment(): void {
    const max = this.participants().length;
    this.targetWinners.update(v => Math.min(v + 1, max));
  }

  decrement(): void {
    this.targetWinners.update(v => Math.max(v - 1, 1));
  }

  startSession(): void {
    if (!this.canStart()) return;
    this.sessionService.participants.set(this.participants());
    this.sessionService.targetWinners.set(this.targetWinners());
    this.isExiting.set(true);

    setTimeout(() => {
      this.router.navigate(['/lucky-wheel']);
    }, 380);
  }
}
