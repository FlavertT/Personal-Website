import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

type Category = 'MODA' | 'CINE' | 'INTERIORES' | 'ESTILO';

interface Post {
  id: number;
  category: Category;
  title: string;
  excerpt: string;
  imageUrl: string;
  featured: boolean;
}

interface LetterboxdFilm {
  title: string;
  link: string;
  thumbnail: string;
}

interface LetterboxdResponse {
  status: string;
  items: LetterboxdFilm[];
}

const DEMO_POSTS: Post[] = [
  { id: 1, category: 'MODA', title: 'Vestirse también es editar', excerpt: 'Cómo construir un guardarropa con intención y menos ruido.', imageUrl: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1500&q=85', featured: true },
  { id: 2, category: 'INTERIORES', title: 'Una casa que baja el volumen', excerpt: 'Materiales honestos, luz suave y objetos con historia.', imageUrl: '/media/interior-red-light.webp', featured: false },
  { id: 3, category: 'CINE', title: 'Cinco películas para volver a mirar', excerpt: 'Encuadres, silencios y decisiones que envejecen bien.', imageUrl: '/media/sentimental-value-poster.webp', featured: false },
  { id: 4, category: 'ESTILO', title: 'Rituales lentos para días rápidos', excerpt: 'Café, papel y una hora sin notificaciones.', imageUrl: '/media/desk-color.webp', featured: false },
  { id: 5, category: 'INTERIORES', title: 'El objeto justo, en el lugar justo', excerpt: 'Una defensa de los espacios vividos, imperfectos y personales.', imageUrl: '/media/interior-piano.webp', featured: true },
  { id: 6, category: 'MODA', title: 'Texturas para el frío', excerpt: 'Cuero, lana, denim y por qué el tacto también comunica.', imageUrl: '/media/persian-rug.webp', featured: false }
];

const LETTERBOXD_FEED =
  'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fletterboxd.com%2FFlavertt%2Frss%2F';

const LETTERBOXD_FALLBACK: LetterboxdFilm[] = [
  {
    title: 'Die My Love, 2025 - ★★★',
    link: 'https://letterboxd.com/flavertt/film/die-my-love/',
    thumbnail: 'https://a.ltrbxd.com/resized/film-poster/9/3/1/4/8/0/931480-die-my-love-0-600-0-900-crop.jpg?v=0aac5c73bb'
  },
  {
    title: 'Sentimental Value, 2025 - ★★★★★',
    link: 'https://letterboxd.com/flavertt/film/sentimental-value-2025/',
    thumbnail: 'https://a.ltrbxd.com/resized/film-poster/1/0/1/3/3/5/7/1013357-sentimental-value-2025-0-600-0-900-crop.jpg?v=e89e64a309'
  },
  {
    title: 'Motel Destino, 2024 - ★★★★★',
    link: 'https://letterboxd.com/flavertt/film/motel-destino/',
    thumbnail: 'https://a.ltrbxd.com/resized/film-poster/1/0/4/7/7/9/0/1047790-motel-destino-0-600-0-900-crop.jpg?v=3ce64fa869'
  }
];

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private readonly http = inject(HttpClient);
  readonly posts = signal<Post[]>(DEMO_POSTS);
  readonly activeCategory = signal<'TODO' | Category>('TODO');
  readonly darkMode = signal(false);
  readonly menuOpen = signal(false);
  readonly subscriptionMessage = signal('');
  readonly letterboxdFilms = signal<LetterboxdFilm[]>(LETTERBOXD_FALLBACK);
  email = '';

  readonly filteredPosts = computed(() => {
    const category = this.activeCategory();
    return category === 'TODO'
      ? this.posts()
      : this.posts().filter(post => post.category === category);
  });

  ngOnInit(): void {
    this.http.get<Post[]>('/api/posts').subscribe({
      next: posts => this.posts.set(posts),
      error: () => this.posts.set(DEMO_POSTS)
    });

    this.http.get<LetterboxdResponse>(LETTERBOXD_FEED).subscribe({
      next: response => {
        if (response.status === 'ok' && response.items.length) {
          this.letterboxdFilms.set(response.items.slice(0, 3));
        }
      }
    });
  }

  setCategory(category: 'TODO' | Category): void {
    this.activeCategory.set(category);
  }

  toggleTheme(): void {
    this.darkMode.update(value => !value);
  }

  subscribe(): void {
    const email = this.email.trim();
    if (!email) return;

    this.http.post('/api/subscriptions', { email }).subscribe({
      next: () => this.finishSubscription(email),
      error: () => this.finishSubscription(email)
    });
  }

  private finishSubscription(email: string): void {
    this.subscriptionMessage.set(`LISTO. ${email.toUpperCase()} QUEDÓ EN LA LISTA.`);
    this.email = '';
  }
}
