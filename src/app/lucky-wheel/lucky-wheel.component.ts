import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { forkJoin, of, take, timer } from 'rxjs';
import { catchError } from 'rxjs/operators';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { SessionService } from '../session.service';
import { FireworksComponent } from './fireworks/fireworks.component';

interface SlotGeometry {
  id: string;
  label: string;
  index: number;
  pathD: string;
  labelX: number;
  labelY: number;
  labelRotateDeg: number;
  fillColor: string;
}

interface Slot extends SlotGeometry {
  won: boolean;
}

interface Winner {
  id: string;
  rank: number;
  time: string;
}

@Component({
  selector: 'app-lucky-wheel',
  imports: [FireworksComponent],
  templateUrl: './lucky-wheel.component.html',
  styleUrl: './lucky-wheel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'lucky-wheel-host',
    '(document:keydown.escape)': 'onEscapeKey()',
  },
})
export class LuckyWheelComponent implements OnDestroy {
  private readonly sessionService = inject(SessionService);
  private readonly ngZone = inject(NgZone);

  private readonly allUsers: readonly string[] =
    this.sessionService.participants().length > 0
      ? this.sessionService.participants()
      : Array.from({ length: 30 }, (_, i) => `User_${String(i + 1).padStart(2, '0')}`);

  /** So o vong quay = so nguoi tham gia thuc te (khong con co dinh 30). */
  readonly participantCount = this.allUsers.length;

  private readonly degPerSlot = 360 / this.allUsers.length;

  readonly TARGET_WINNERS =
    this.sessionService.targetWinners() > 0
      ? this.sessionService.targetWinners()
      : 10;

  // Mutable state not tracked by Angular (updated alongside signals)
  private participants: string[] = [...this.allUsers];
  private currentRotation = 0;
  private readonly prefersReducedMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Shared proxy object for GSAP — carries rotation across both spin phases
  private readonly spinProxy = { r: 0 };

  // Phase 1: free-spin timeline (runs until winner is known)
  private freeSpinTl: gsap.core.Timeline | null = null;

  // Phase 2: deceleration tween (lands on winner)
  private decelerateTween: gsap.core.Tween | null = null;

  // Constant coasting speed in °/s for Phase 1b.
  // Phase 2 duration is computed from this value to guarantee a smooth velocity match:
  //   power3.out derivative at t=0 is 3, so t₂ = 3×d₂ / COAST_SPEED
  private readonly COAST_SPEED = 720;
  private readonly MIN_SPIN_MS = 5000;

  // Signals - reactive state
  readonly winners = signal<Winner[]>([]);
  readonly isSpinning = signal(false);
  readonly wheelRotation = signal(0);
  readonly wonIds = signal<ReadonlySet<string>>(new Set<string>());
  readonly popupVisible = signal(false);
  readonly currentWinnerDisplay = signal<Winner | null>(null);

  // Computed signals
  readonly winnerCount = computed(() => this.winners().length);
  readonly isDone = computed(() => this.winnerCount() >= this.TARGET_WINNERS);
  readonly canSpin = computed(
    () => !this.isSpinning() && !this.isDone() && this.participants.length > 0
  );

  // Static geometry (computed once on construction)
  private readonly slotGeometry: SlotGeometry[] = this.computeSlotGeometry();

  // Reactive slots: derive won state from wonIds signal
  readonly slots = computed<Slot[]>(() => {
    const won = this.wonIds();
    return this.slotGeometry.map(g => ({ ...g, won: won.has(g.id) }));
  });

  // Direct reference to the rotating SVG group (for GSAP direct DOM update)
  readonly wheelGroupRef = viewChild.required<ElementRef<SVGGElement>>('wheelGroup');

  ngOnDestroy(): void {
    this.freeSpinTl?.kill();
    this.decelerateTween?.kill();
  }

  /**
   * Bat dau quay vong quay.
   *
   * Phase 1: Khoi dong quay tu do (tang toc -> toc do on dinh) ngay khi nhan nut.
   * Dong thoi goi API lay nguoi thang + dam bao quay du MIN_SPIN_MS.
   * Phase 2: Khi co ket qua, kill Phase 1 va chay giam toc chinh xac den o nguoi thang.
   */
  spin(): void {
    if (!this.canSpin()) return;
    this.isSpinning.set(true);

    const eligibleParticipants = [...this.participants];

    // Phase 1: start free spin immediately (outside zone = no CD per frame)
    this.spinProxy.r = this.currentRotation;
    this.ngZone.runOutsideAngular(() => this.startFreeSpin());

    // Wrap API call so errors produce a fallback value instead of erroring the forkJoin.
    // Without this, a network error fires the error handler immediately,
    // bypassing the timer and making the wheel stop before MIN_SPIN_MS.
    const winner$ = this.sessionService.revealNext().pipe(
      catchError(() => {
        const fallback =
          eligibleParticipants[Math.floor(Math.random() * eligibleParticipants.length)];
        return of(fallback);
      })
    );

    // Call API and wait for minimum spin time in parallel
    forkJoin([winner$, timer(this.MIN_SPIN_MS)])
      .pipe(take(1))
      .subscribe(([winnerId]) => {
        this.ngZone.runOutsideAngular(() =>
          this.transitionToWinner(winnerId, eligibleParticipants)
        );
      });
  }

  /**
   * Phase 1: Quay tu do khong co diem dung dinh truoc.
   * Phase 1a: Tang toc tu 0 len COAST_SPEED trong 1.5s.
   * Phase 1b: Quay deu o COAST_SPEED (rat dai - se bi kill khi co winner).
   *
   * Giai thich toan hoc tang toc:
   *   power2.in: ease'(1) = 2 => toc do cuoi = 2 * d / t
   *   Can: 2 * d1a / t1a = COAST_SPEED => d1a = t1a * COAST_SPEED / 2
   */
  private startFreeSpin(): void {
    const proxy = this.spinProxy;
    const wheelEl = this.wheelGroupRef().nativeElement;
    const update = () => wheelEl.setAttribute('transform', `rotate(${proxy.r} 200 200)`);

    const t1a = 1.5; // giay tang toc
    const d1a = (t1a * this.COAST_SPEED) / 2; // = 540° (1.5 vong)

    const t1b = 60; // giay quay deu (du dai cho moi truong hop)
    const d1b = this.COAST_SPEED * t1b; // = 43200°

    const start = proxy.r;

    this.freeSpinTl = gsap.timeline();
    this.freeSpinTl
      .to(proxy, {
        r: start + d1a,
        duration: t1a,
        ease: 'power2.in',
        onUpdate: update,
      })
      .to(proxy, {
        r: start + d1a + d1b,
        duration: t1b,
        ease: 'none',
        onUpdate: update,
      });
  }

  /**
   * Phase 2: Kill Phase 1 va giam toc chinh xac den o nguoi thang.
   *
   * Giai thich velocity matching:
   *   power3.out: ease'(0) = 3 => toc do ban dau = 3 * d2 / t2
   *   De khop voi COAST_SPEED: t2 = 3 * d2 / COAST_SPEED
   *   => Khong co giat khi chuyen Phase 1b -> Phase 2.
   */
  private transitionToWinner(winnerId: string, fallbackPool: string[]): void {
    this.freeSpinTl?.kill();

    // Neu API tra ve ID khong hop le, dung fallback ngau nhien
    let resolvedId = winnerId;
    if (!this.allUsers.includes(resolvedId) || !fallbackPool.includes(resolvedId)) {
      resolvedId = fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
    }

    const slot = this.allUsers.indexOf(resolvedId);
    const slotCenter = slot * this.degPerSlot + this.degPerSlot / 2; // goc giua cua o (do, tu 12 gio CW)
    const targetMod = (360 - slotCenter) % 360;
    const curR = this.spinProxy.r;
    const curMod = ((curR % 360) + 360) % 360;
    const correction = ((targetMod - curMod) + 360) % 360;

    const extraRotations = 3;
    const d2 = extraRotations * 360 + correction;
    const t2 = (3 * d2) / this.COAST_SPEED; // dam bao toc do ban dau bang COAST_SPEED
    const finalRotation = curR + d2;

    const proxy = this.spinProxy;
    const wheelEl = this.wheelGroupRef().nativeElement;

    this.decelerateTween = gsap.to(proxy, {
      r: finalRotation,
      duration: t2,
      ease: 'power3.out',
      onUpdate: () => wheelEl.setAttribute('transform', `rotate(${proxy.r} 200 200)`),
      onComplete: () => {
        this.ngZone.run(() => {
          this.currentRotation = finalRotation;
          this.wheelRotation.set(finalRotation);
          this.recordWinner(resolvedId);
        });
      },
    });
  }

  /**
   * Ghi nhan nguoi thang, cap nhat state, ban confetti, hien popup.
   */
  private recordWinner(winnerId: string): void {
    this.participants = this.participants.filter(p => p !== winnerId);
    this.wonIds.update(prev => new Set([...prev, winnerId]));

    const rank = this.winners().length + 1;
    const time = new Date().toLocaleTimeString('vi-VN');
    const winner: Winner = { id: winnerId, rank, time };

    this.winners.update(prev => [...prev, winner]);
    this.isSpinning.set(false);
    this.fireConfetti();
    this.currentWinnerDisplay.set(winner);
    this.popupVisible.set(true);
  }

  /**
   * Ban hieu ung phao hoa (mau vang + trang).
   */
  private fireConfetti(): void {
    if (this.prefersReducedMotion) return;
    const colors = ['#f5c542', '#ffffff', '#e0a82e', '#fffbe6'];
    confetti({ particleCount: 80, spread: 60, origin: { x: 0.4, y: 0.5 }, colors, ticks: 180 });
    setTimeout(() => {
      confetti({ particleCount: 60, spread: 55, origin: { x: 0.6, y: 0.5 }, colors, ticks: 180 });
    }, 300);
  }

  /**
   * Xuat danh sach nguoi thang ra file winners.csv.
   * Co BOM UTF-8 de mo dung trong Excel tieng Viet.
   */
  exportCSV(): void {
    const list = this.winners();
    if (list.length === 0) return;
    const header = 'STT,ID,Gio trung';
    const rows = list.map(w => `${w.rank},"${w.id}","${w.time}"`);
    const csv = '﻿' + [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'winners.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 100);
  }

  closePopup(): void {
    this.popupVisible.set(false);
  }

  closePopupOnOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.closePopup();
  }

  onEscapeKey(): void {
    if (this.popupVisible()) this.closePopup();
  }

  /**
   * Rut gon ten qua dai de tranh vo/chong chu trong o vong quay.
   */
  private truncateLabel(id: string): string {
    const MAX_CHARS = 11;
    return id.length > MAX_CHARS ? `${id.slice(0, MAX_CHARS - 1)}…` : id;
  }

  /**
   * Chu cai dai dien cho avatar trong Hall of Fame (toi da 2 ky tu).
   */
  initials(id: string): string {
    const parts = id.replace(/[_-]+/g, ' ').trim().split(/\s+/);
    const chars = parts.length > 1
      ? parts[0][0] + parts[parts.length - 1][0]
      : id.slice(0, 2);
    return chars.toUpperCase();
  }

  /**
   * Tinh toan geometry (path SVG, vi tri nhan) cho tung o vong quay.
   * So o = so nguoi tham gia thuc te, moi o rong 360/soNguoi do.
   * Goc tinh tu 12 gio, tang theo chieu kim dong ho.
   * x = cx + r*sin(rad), y = cy - r*cos(rad)
   */
  private computeSlotGeometry(): SlotGeometry[] {
    // rLabel dat o giua ban kinh hub va vien de nhan chay doc theo huong tam ra ngoai
    // (khong phai theo huong tiep tuyen), vi khoang trong doc ban kinh (~150px) rong hon
    // nhieu so voi be rong tiep tuyen cua 1 o (~27px o r=128 khi co 30 o) - tranh chong chu.
    const cx = 200, cy = 200, r = 190, rLabel = 120;
    const DEG_PER_SLOT = this.degPerSlot;

    return (this.allUsers as string[]).map((id, i) => {
      const startDeg = i * DEG_PER_SLOT;
      const endDeg = startDeg + DEG_PER_SLOT;
      const midDeg = startDeg + DEG_PER_SLOT / 2;
      const toRad = (d: number) => (d * Math.PI) / 180;

      const x1 = cx + r * Math.sin(toRad(startDeg));
      const y1 = cy - r * Math.cos(toRad(startDeg));
      const x2 = cx + r * Math.sin(toRad(endDeg));
      const y2 = cy - r * Math.cos(toRad(endDeg));

      // SVG arc path: M tam L diem-dau A ban-kinh 0 0 1 diem-cuoi Z
      const pathD =
        `M ${cx} ${cy}` +
        ` L ${x1.toFixed(3)} ${y1.toFixed(3)}` +
        ` A ${r} ${r} 0 0 1 ${x2.toFixed(3)} ${y2.toFixed(3)}` +
        ` Z`;

      const lx = cx + rLabel * Math.sin(toRad(midDeg));
      const ly = cy - rLabel * Math.cos(toRad(midDeg));

      // -90: xoay truc chu tu "tiep tuyen" (mac dinh) sang "huong tam ra ngoai".
      // Nua ben trai (rot trong khoang 90°-270°) se bi lat nguoc/dao chieu doc neu
      // giu nguyen, nen cong them 180° de chu luon dung chieu, de doc.
      let rot = (midDeg - 90) % 360;
      if (rot < 0) rot += 360;
      if (rot > 90 && rot < 270) rot += 180;

      return {
        id,
        label: this.truncateLabel(id),
        index: i,
        pathD,
        labelX: lx,
        labelY: ly,
        labelRotateDeg: rot % 360,
        fillColor: i % 2 === 0 ? 'var(--wedge-a)' : 'var(--wedge-b)',
      };
    });
  }
}
