import { Component } from '@angular/core';

@Component({
  selector: 'app-complaints-wrapper',
  template: `
    <section class="relative isolate overflow-hidden">
      <div class="absolute inset-0 -z-10 animated-gradient opacity-90"></div>
      <div class="absolute inset-0 z-0 bg-black/55"></div>
      <div class="absolute -top-20 -left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl hidden md:block"></div>
      <div class="absolute -bottom-24 -right-24 w-80 h-80 bg-black/10 rounded-full blur-3xl hidden md:block"></div>

      <div class="relative z-10">
        <router-outlet></router-outlet>
      </div>
    </section>
  `,
  styles: [`
    .animated-gradient{background:linear-gradient(135deg,#4f46e5,#7c3aed,#0ea5e9);background-size:400% 400%;animation:ag 18s ease infinite}
    @keyframes ag{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
  `]
})
export class ComplaintsWrapperComponent {}
