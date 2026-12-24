import { HttpClient } from '@angular/common/http';
import { Component, computed, HostListener, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

const ARCHIVE_PAGES = [
  { id: 'home', label: 'Inicio' },
  { id: 'journal', label: 'Journal' },
  { id: 'projects', label: 'Proyectos' },
  { id: 'work', label: 'Trabajos' },
  { id: 'movies', label: 'Películas' },
  { id: 'manifesto', label: 'Manifiesto' },
  { id: 'profile', label: 'Sobre mí' },
  { id: 'contact', label: 'Contacto' }
] as const;

type ArchivePage = typeof ARCHIVE_PAGES[number]['id'];

function pageFromHash(): ArchivePage {
  return ARCHIVE_PAGES.find(page => page.id === window.location.hash.slice(1))?.id ?? 'home';
}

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

interface PortfolioProject {
  index: string;
  title: string;
  category: string;
  description: string;
  trust: string;
  technologies: string[];
  liveUrl: string;
  liveLabel: string;
  repositoryUrl?: string;
}

type WorkFilter =
  | 'TODOS'
  | 'planta-inyectora'
  | 'autopartes'
  | 'solar'
  | 'tablestacado'
  | 'cancha-futbol'
  | 'pilates';

interface WorkImage {
  src: string;
  alt: string;
}

interface WorkProject {
  slug: Exclude<WorkFilter, 'TODOS'>;
  index: string;
  title: string;
  category: string;
  description: string;
  images: WorkImage[];
}

interface WorkFilterOption {
  value: WorkFilter;
  label: string;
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

const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    index: '01',
    title: 'La Cocina del Bondi',
    category: 'CASO REAL · PROPUESTA Y PRESUPUESTO',
    description: 'Presentación comercial creada para ordenar una necesidad real, explicar el alcance del trabajo y ofrecer un próximo paso claro a un emprendimiento gastronómico de Ensenada.',
    trust: 'Trabajo desarrollado a partir del relevamiento del negocio, su comunicación y sus objetivos comerciales.',
    technologies: ['Estrategia', 'Diseño editorial', 'Presupuesto', 'Comunicación'],
    liveUrl: '/projects/la-cocina-del-bondi-propuesta.pdf',
    liveLabel: 'Ver caso completo'
  },
  {
    index: '02',
    title: 'FLAVERTT Journal',
    category: 'SITIO PERSONAL · CÓDIGO PÚBLICO',
    description: 'Portfolio y archivo editorial responsive que reúne desarrollo web, cultura visual, fotografía aérea y proyectos profesionales en una misma identidad.',
    trust: 'Diseño, contenido, desarrollo y mantenimiento realizados de punta a punta.',
    technologies: ['Angular', 'TypeScript', 'Responsive', 'API'],
    liveUrl: 'https://flavertt.com/',
    liveLabel: 'Ver sitio publicado',
    repositoryUrl: 'https://github.com/FlavertT/Personal-Website'
  }
];

const WORK_FILTERS: WorkFilterOption[] = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'planta-inyectora', label: 'Planta inyectora' },
  { value: 'autopartes', label: 'Autopartes' },
  { value: 'solar', label: 'Energía solar' },
  { value: 'tablestacado', label: 'Tablestacado' },
  { value: 'cancha-futbol', label: 'Cancha de fútbol' },
  { value: 'pilates', label: 'Pilates' }
];

const WORK_PROJECTS: WorkProject[] = [
  {
    slug: 'planta-inyectora',
    index: '01',
    title: 'Planta inyectora',
    category: 'DRONE + INTERIOR · INDUSTRIA',
    description: 'Registro técnico de instalaciones, maquinaria y operación dentro de una planta industrial.',
    images: Array.from({ length: 4 }, (_, index) => ({
      src: `/media/work/planta-inyectora-${String(index + 1).padStart(2, '0')}.webp`,
      alt: `Registro de planta inyectora, fotografía ${index + 1}`
    }))
  },
  {
    slug: 'autopartes',
    index: '02',
    title: 'Autopartes',
    category: 'FOTOGRAFÍA INDUSTRIAL',
    description: 'Cobertura de planta, maquinaria y línea de ensamblaje.',
    images: Array.from({ length: 3 }, (_, index) => ({
      src: `/media/work/autopartes-${String(index + 1).padStart(2, '0')}.webp`,
      alt: `Registro industrial de autopartes, fotografía ${index + 1}`
    }))
  },
  {
    slug: 'solar',
    index: '03',
    title: 'Energía solar',
    category: 'DRONE · ENERGÍA',
    description: 'Seguimiento aéreo de una instalación fotovoltaica industrial, desde el montaje hasta la vista general del sistema.',
    images: Array.from({ length: 6 }, (_, index) => ({
      src: `/media/work/solar-${String(index + 1).padStart(2, '0')}.webp`,
      alt: `Instalación industrial de energía solar, fotografía ${index + 1}`
    }))
  },
  {
    slug: 'tablestacado',
    index: '04',
    title: 'Tablestacado',
    category: 'DRONE · OBRA CIVIL',
    description: 'Registro aéreo del avance de una obra civil sobre el frente costero.',
    images: Array.from({ length: 3 }, (_, index) => ({
      src: `/media/work/tablestacado-${String(index + 1).padStart(2, '0')}.webp`,
      alt: `Obra de tablestacado en frente costero, fotografía ${index + 1}`
    }))
  },
  {
    slug: 'cancha-futbol',
    index: '05',
    title: 'Cancha de fútbol',
    category: 'FOTOGRAFÍA AÉREA · DEPORTE',
    description: 'Registro aéreo nocturno de un complejo deportivo, con vistas cenitales y panorámicas del predio en actividad.',
    images: Array.from({ length: 2 }, (_, index) => ({
      src: `/media/work/cancha-futbol-${String(index + 1).padStart(2, '0')}.webp`,
      alt: `Complejo de canchas de fútbol de noche, fotografía ${index + 1}`
    }))
  },
  {
    slug: 'pilates',
    index: '06',
    title: 'Pilates',
    category: 'FOTOGRAFÍA · BIENESTAR',
    description: 'Cobertura fotográfica de una clase, el espacio y su dinámica de trabajo.',
    images: Array.from({ length: 5 }, (_, index) => ({
      src: `/media/work/pilates-${String(index + 1).padStart(2, '0')}.webp`,
      alt: `Cobertura fotográfica de una clase de pilates, fotografía ${index + 1}`
    }))
  }
];

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css', './archive.css']
})
export class App implements OnInit {
  private readonly http = inject(HttpClient);
  readonly posts = signal<Post[]>(DEMO_POSTS);
  readonly activeCategory = signal<'TODO' | Category>('TODO');
  readonly darkMode = signal(false);
  readonly pages = ARCHIVE_PAGES;
  readonly activePage = signal<ArchivePage>(pageFromHash());
  readonly subscriptionMessage = signal('');
  readonly letterboxdFilms = signal<LetterboxdFilm[]>(LETTERBOXD_FALLBACK);
  readonly portfolioProjects = PORTFOLIO_PROJECTS;
  readonly workProjects = WORK_PROJECTS;
  readonly workFilters = WORK_FILTERS;
  readonly activeWork = signal<WorkFilter>('TODOS');
  email = '';

  readonly filteredPosts = computed(() => {
    const category = this.activeCategory();
    return category === 'TODO'
      ? this.posts()
      : this.posts().filter(post => post.category === category);
  });

  readonly filteredWorkProjects = computed(() => {
    const filter = this.activeWork();
    return filter === 'TODOS'
      ? this.workProjects
      : this.workProjects.filter(project => project.slug === filter);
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

  navigate(event: MouseEvent, page: ArchivePage): void {
    // Preserve normal link behavior for opening a page in another tab/window.
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    if (window.location.hash !== '#' + page) {
      window.history.pushState(null, '', '#' + page);
    }
    this.activePage.set(page);
    window.scrollTo(0, 0);
  }

  @HostListener('window:hashchange')
  syncPage(): void {
    this.activePage.set(pageFromHash());
    window.scrollTo(0, 0);
  }

  setCategory(category: 'TODO' | Category): void {
    this.activeCategory.set(category);
  }

  setWorkFilter(filter: WorkFilter): void {
    this.activeWork.set(filter);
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
