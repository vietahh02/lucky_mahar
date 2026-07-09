import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  viewChild,
} from '@angular/core';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
  decay: number;
  gravity: number;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number; alpha: number }>;
}

const COLORS = [
  '#ff595e',
  '#ffca3a',
  '#8ac926',
  '#1982c4',
  '#6a4c93',
  '#ff6b6b',
  '#ffd93d',
  '#6bcb77',
  '#4d96ff',
  '#ff7eb3',
  '#f72585',
  '#b5179e',
  '#7209b7',
  '#560bad',
  '#480ca8',
  '#3a0ca3',
  '#3f37c9',
  '#4361ee',
  '#4895ef',
  '#4cc9f0',
];

@Component({
  selector: 'app-fireworks',
  template: '<canvas #canvas class="fireworks-canvas"></canvas>',
  styleUrl: './fireworks.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FireworksComponent implements AfterViewInit, OnDestroy {
  private readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('canvas');

  private readonly particles: Particle[] = [];
  private readonly rockets: Rocket[] = [];
  private animationFrame?: number;
  private lastLaunch = 0;

  ngAfterViewInit(): void {
    const canvas = this.canvasRef()?.nativeElement;
    const context = canvas?.getContext('2d');

    if (!canvas || !context) {
      return;
    }

    this.resizeCanvas();
    this.launchOpeningBursts(canvas.width, canvas.height);
    window.addEventListener('resize', this.resizeCanvas);
    this.animationFrame = requestAnimationFrame(time =>
      this.animate(canvas, context, time)
    );
  }

  ngOnDestroy(): void {
    if (this.animationFrame !== undefined) {
      cancelAnimationFrame(this.animationFrame);
    }

    window.removeEventListener('resize', this.resizeCanvas);
  }

  private readonly resizeCanvas = (): void => {
    const canvas = this.canvasRef()?.nativeElement;

    if (canvas) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
  };

  private animate(
    canvas: HTMLCanvasElement,
    context: CanvasRenderingContext2D,
    time: number
  ): void {
    context.clearRect(0, 0, canvas.width, canvas.height);

    if (time - this.lastLaunch > 300 + Math.random() * 450) {
      this.launchRocket(canvas.width, canvas.height);
      if (Math.random() > 0.5) {
        this.launchRocket(canvas.width, canvas.height);
      }
      this.lastLaunch = time;
    }

    this.drawRockets(context);
    this.drawParticles(context);

    this.animationFrame = requestAnimationFrame(nextTime =>
      this.animate(canvas, context, nextTime)
    );
  }

  private launchRocket(canvasWidth: number, canvasHeight: number): void {
    this.rockets.push({
      x: Math.random() * canvasWidth * 0.84 + canvasWidth * 0.08,
      y: canvasHeight,
      vy: -(Math.random() * 5 + 10),
      targetY: Math.random() * canvasHeight * 0.4 + canvasHeight * 0.05,
      color: this.randomColor(),
      trail: [],
    });
  }

  private launchOpeningBursts(canvasWidth: number, canvasHeight: number): void {
    this.explode(canvasWidth * 0.2, canvasHeight * 0.22, this.randomColor());
    this.explode(canvasWidth * 0.8, canvasHeight * 0.2, this.randomColor());
    this.explode(canvasWidth * 0.5, canvasHeight * 0.12, this.randomColor());
    this.explode(canvasWidth * 0.35, canvasHeight * 0.15, this.randomColor());
    this.explode(canvasWidth * 0.65, canvasHeight * 0.28, this.randomColor());
    this.explode(canvasWidth * 0.15, canvasHeight * 0.35, this.randomColor());
    this.explode(canvasWidth * 0.85, canvasHeight * 0.4, this.randomColor());
    this.explode(canvasWidth * 0.45, canvasHeight * 0.3, this.randomColor());
    this.explode(canvasWidth * 0.6, canvasHeight * 0.1, this.randomColor());
    this.explode(canvasWidth * 0.25, canvasHeight * 0.08, this.randomColor());
  }

  private drawRockets(context: CanvasRenderingContext2D): void {
    for (let rocketIndex = this.rockets.length - 1; rocketIndex >= 0; rocketIndex--) {
      const rocket = this.rockets[rocketIndex];
      rocket.trail.push({ x: rocket.x, y: rocket.y, alpha: 1 });
      rocket.y += rocket.vy;
      rocket.vy *= 0.99;

      for (let trailIndex = rocket.trail.length - 1; trailIndex >= 0; trailIndex--) {
        const trail = rocket.trail[trailIndex];
        trail.alpha -= 0.06;

        if (trail.alpha <= 0) {
          rocket.trail.splice(trailIndex, 1);
          continue;
        }

        context.beginPath();
        context.arc(trail.x, trail.y, 2, 0, Math.PI * 2);
        context.fillStyle = `rgba(255, 220, 150, ${trail.alpha})`;
        context.fill();
      }

      context.beginPath();
      context.arc(rocket.x, rocket.y, 3, 0, Math.PI * 2);
      context.fillStyle = '#ffe8b0';
      context.fill();

      if (rocket.y <= rocket.targetY) {
        this.explode(rocket.x, rocket.y, rocket.color);
        this.rockets.splice(rocketIndex, 1);
      }
    }
  }

  private explode(x: number, y: number, color: string): void {
    const count = Math.floor(Math.random() * 60) + 80;

    for (let index = 0; index < count; index++) {
      const angle = (Math.PI * 2 * index) / count + (Math.random() - 0.5) * 0.5;
      const speed = Math.random() * 6 + 2;

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        color: Math.random() > 0.3 ? color : this.randomColor(),
        size: Math.random() * 2.5 + 1,
        decay: Math.random() * 0.015 + 0.008,
        gravity: 0.04,
      });
    }
  }

  private drawParticles(context: CanvasRenderingContext2D): void {
    for (let index = this.particles.length - 1; index >= 0; index--) {
      const particle = this.particles[index];
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += particle.gravity;
      particle.vx *= 0.99;
      particle.alpha -= particle.decay;

      if (particle.alpha <= 0) {
        this.particles.splice(index, 1);
        continue;
      }

      context.globalAlpha = particle.alpha;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fillStyle = particle.color;
      context.shadowBlur = 6;
      context.shadowColor = particle.color;
      context.fill();
    }

    context.globalAlpha = 1;
    context.shadowBlur = 0;
  }

  private randomColor(): string {
    return COLORS[Math.floor(Math.random() * COLORS.length)];
  }
}
