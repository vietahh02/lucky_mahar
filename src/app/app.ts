import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NgOptimizedImage],
  template: `
    <div class="brand-logos">
      <img ngSrc="logoGame.png" width="121" height="121" priority alt="Logo Game" />
      <img ngSrc="logoMyID.png" width="121" height="121" priority alt="Logo MyID" />
    </div>
    <router-outlet />
  `,
  styles: `
    .brand-logos {
      position: fixed;
      top: 0;
      left: 0;
      z-index: 1000;
      display: flex;
      gap: 10px;
      padding: 12px;
      margin-left: 20px;
    }

    .brand-logos img {
      width: 90px;
      height: 90px;
      object-fit: contain;
    }
  `,
})
export class App {}
