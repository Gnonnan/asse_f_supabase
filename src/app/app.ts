import { Component, signal } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Header } from './components/header/header';
import { Footer } from './components/footer/footer';
import { CommonModule } from '@angular/common';
import { Menu } from './components/menu/menu';
import { createClient } from '@supabase/supabase-js'

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    Header, 
    Footer, 
    CommonModule, 
    Menu
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('asse_f_supabase');

  // Create a single supabase client for interacting with your database
  supabase = createClient('https://skdotkcmaqmugfscflaf.supabase.co', 'sb_publishable__GC4u-eyO6Bpm3JrdNsK5w_IOvntu21')

  showLayout = true;

  constructor(private router: Router, private route: ActivatedRoute) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        let current = this.route;

        while (current.firstChild) {
          current = current.firstChild;
        }

        this.showLayout = !current.snapshot.data['hideLayout'];
      });
  }
}
