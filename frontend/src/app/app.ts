import { HttpClient } from '@angular/common/http';
import { Component, computed, HostListener, inject, OnInit, signal } from '@angular/core';

const MAIN_PAGES = [
  { id: 'home', label: 'Inicio' },
  { id: 'services', label: 'Servicios' },
  { id: 'projects', label: 'Proyectos' },
  { id: 'work', label: 'Portfolio' },
  { id: 'profile', label: 'Sobre mí' },
  { id: 'contact', label: 'Contacto' }
] as const;

const ARCHIVE_PAGES = [
  ...MAIN_PAGES,
  { id: 'journal', label: 'Journal' },
  { id: 'movies', label: 'Películas' },
  { id: 'manifesto', label: 'Manifiesto' }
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

interface PortfolioProject {
  index: string;
  title: string;
  category: string;
  description: string;
  trust: string;
  deliverable: string;
  year?: string;
  result?: string;
  technologies: string[];
  liveUrl: string;
  liveLabel: string;
  repositoryUrl?: string;
}

type WorkFilter =
  | 'TODOS'
  | 'cimepro'
  | 'planta-inyectora'
  | 'autopartes'
  | 'conteplat'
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
  client?: string;
  year?: string;
  role?: string;
  deliverable?: string;
  result?: string;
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

const SERVICES = [
  {
    title: 'Producción audiovisual',
    description: 'Piezas visuales para comunicar lo que hace una empresa, institución o proyecto.',
    items: ['Grabación y edición de video', 'Fotografía industrial y editorial', 'Registro aéreo con drone', 'Cobertura y documentación de procesos'],
    target: 'work' as const,
    link: 'Ver portfolio audiovisual'
  },
  {
    title: 'Desarrollo web',
    description: 'Sitios y experiencias digitales con foco en la claridad, el contenido y la usabilidad.',
    items: ['Sitios institucionales y portfolios', 'Landing pages y presencia digital', 'Prototipos de aplicaciones web', 'Integración de contenidos y APIs'],
    target: 'projects' as const,
    link: 'Ver proyectos de desarrollo'
  },
  {
    title: 'Comunicación digital',
    description: 'Una mirada integral sobre cómo presentar un proyecto y organizar sus materiales.',
    items: ['Contenido para medios digitales', 'Diseño de presentaciones y propuestas', 'Comunicación institucional', 'Edición y adaptación de piezas visuales'],
    target: 'projects' as const,
    link: 'Ver proyectos'
  }
];

const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    index: '01',
    title: 'La Cocina del Bondi',
    category: 'CASO REAL · PROPUESTA Y PRESUPUESTO',
    description: 'Presentación comercial creada para ordenar una necesidad real, explicar el alcance del trabajo y ofrecer un próximo paso claro a un emprendimiento gastronómico de Ensenada.',
    trust: 'Relevamiento del negocio, su comunicación y sus objetivos comerciales.',
    deliverable: 'Propuesta comercial y presupuesto en PDF.',
    technologies: ['Estrategia', 'Diseño editorial', 'Presupuesto', 'Comunicación'],
    liveUrl: '/projects/la-cocina-del-bondi-propuesta.pdf',
    liveLabel: 'Ver propuesta'
  },
  {
    index: '02',
    title: 'FLAVERTT · Portfolio',
    category: 'SITIO PERSONAL · CÓDIGO PÚBLICO',
    description: 'Reunir proyectos tecnológicos y trayectoria audiovisual en un sitio personal adaptable a distintos dispositivos.',
    trust: 'Diseño, contenido, desarrollo y mantenimiento realizados de punta a punta.',
    deliverable: 'Sitio publicado y código fuente disponible.',
    technologies: ['Angular', 'TypeScript', 'Responsive', 'API'],
    liveUrl: 'https://flavertt.com/',
    liveLabel: 'Ver sitio publicado',
    repositoryUrl: 'https://github.com/FlavertT/Personal-Website'
  },
  {
    index: '03',
    title: 'KOTTO',
    category: 'PROYECTO ACADÉMICO GRUPAL · CIBERSEGURIDAD',
    description: 'Laboratorio para estudiar la detección de incidentes y el análisis forense en un entorno industrial simulado.',
    trust: 'Trabajo final grupal de la Diplomatura en Ciberseguridad Aplicada, con simulación de un PLC, registro de evidencias, alertas y experimentos controlados.',
    deliverable: 'Prototipo académico, documentación técnica y repositorio público.',
    technologies: ['Python', 'Django', 'SQLite', 'SOC', 'Forense digital'],
    liveUrl: 'https://github.com/FlavertT/kotto-laboratorio-soc',
    liveLabel: 'Ver laboratorio'
  }
];

const WORK_FILTERS: WorkFilterOption[] = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'cimepro', label: 'CIMEPRO' },
  { value: 'conteplat', label: 'CONTEPLAT' },
  { value: 'planta-inyectora', label: 'Planta inyectora' },
  { value: 'autopartes', label: 'Autopartes' },
  { value: 'tablestacado', label: 'Tablestacado' },
  { value: 'cancha-futbol', label: 'Cancha de fútbol' },
  { value: 'pilates', label: 'Pilates' }
];

const WORK_PROJECTS: WorkProject[] = [
  {
    slug: 'cimepro',
    index: '01',
    title: 'CIMEPRO · Industria y energía solar',
    category: 'DRONE · FOTOGRAFÍA INDUSTRIAL',
    description: 'Durante cinco jornadas, documenté el montaje de paneles solares y las instalaciones industriales de CIMEPRO. El registro combinó vistas aéreas, cenitales y de interior para mostrar la escala de la obra y el trabajo del equipo, con fines de comunicación institucional.',
    client: 'CIMEPRO',
    year: 'Fines de 2025',
    role: 'Fotografía aérea con drone y registro de instalaciones industriales.',
    deliverable: 'Entrega de todo el material registrado en bruto, sin edición.',
    images: [
      { src: '/media/work/cimepro/montaje-cenital.webp', alt: 'Vista cenital del equipo instalando paneles solares sobre la cubierta industrial' },
      { src: '/media/work/cimepro/vista-general.webp', alt: 'Vista aérea general de la nave industrial durante el montaje' },
      { src: '/media/work/cimepro/traslado-paneles.webp', alt: 'Operarios trasladando paneles solares con una plataforma elevadora' },
      { src: '/media/work/cimepro/interior-industrial.webp', alt: 'Interior de la planta industrial con maquinaria y líneas de producción' },
      { src: '/media/work/cimepro/estructura-metalica.webp', alt: 'Vista cenital de una estructura metálica en obra' },
      { src: '/media/work/cimepro/equipo-en-cubierta.webp', alt: 'Equipo trabajando en la cubierta junto a una plataforma elevadora' },
      { src: '/media/work/cimepro/panoramica-cubierta.webp', alt: 'Panorámica aérea de la cubierta industrial y el montaje de módulos solares' },
      { src: '/media/work/cimepro/paneles-instalados.webp', alt: 'Vista cenital de filas de paneles solares instalados sobre la cubierta' }
    ]
  },
  {
    slug: 'conteplat',
    index: '02',
    title: 'CONTEPLAT · Producción industrial',
    category: 'DRONE · FOTOGRAFÍA Y VIDEO INDUSTRIAL',
    description: 'Cobertura audiovisual de una planta de inyección para los sectores farmacéutico y alimentario. A lo largo de distintas jornadas, documenté sus líneas de producción, maquinaria, logística interna e infraestructura exterior, incluidos los silos y la instalación fotovoltaica.',
    client: 'CONTEPLAT',
    year: '2025–2026',
    role: 'Registro fotográfico y de video, con tomas aéreas de drone y de interior.',
    images: [
      { src: '/media/work/solar-01.webp', alt: 'Vista aérea de la fachada de CONTEPLAT y sus instalaciones fotovoltaicas' },
      { src: '/media/work/conteplat/planta-interior.webp', alt: 'Panorámica del interior de la planta de producción' },
      { src: '/media/work/conteplat/maquinaria-equipo.webp', alt: 'Maquinaria industrial y trabajadores junto a la línea de producción' },
      { src: '/media/work/conteplat/logistica-interna.webp', alt: 'Operarios y autoelevador durante el movimiento de materiales' },
      { src: '/media/work/conteplat/transporte-interno.webp', alt: 'Equipos de transporte interno de materiales' },
      { src: '/media/work/conteplat/linea-produccion.webp', alt: 'Vista frontal de una línea de producción industrial' },
      { src: '/media/work/conteplat/silos.webp', alt: 'Vista aérea de los silos y la cubierta de la planta de CONTEPLAT' },
      { src: '/media/work/conteplat/paneles-cenital.webp', alt: 'Vista cenital del sistema de paneles solares de CONTEPLAT' }
    ]
  },
  {
    slug: 'planta-inyectora',
    index: '03',
    title: 'Planta inyectora',
    category: 'DRONE + INTERIOR · INDUSTRIA',
    description: 'Registro técnico de instalaciones, maquinaria y operación dentro de una planta industrial.',
    images: [
      { src: '/media/work/planta-inyectora-01.webp', alt: 'Personal en el área de almacenamiento de una planta industrial' },
      { src: '/media/work/planta-inyectora-04.webp', alt: 'Máquinas de inyección en planta industrial' }
    ]
  },
  {
    slug: 'autopartes',
    index: '04',
    title: 'Autopartes',
    category: 'FOTOGRAFÍA INDUSTRIAL',
    description: 'Cobertura de planta, maquinaria y línea de ensamblaje.',
    images: Array.from({ length: 3 }, (_, index) => ({
      src: `/media/work/autopartes-${String(index + 1).padStart(2, '0')}.webp`,
      alt: `Registro industrial de autopartes, fotografía ${index + 1}`
    }))
  },
  {
    slug: 'tablestacado',
    index: '05',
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
    index: '06',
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
    index: '07',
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
  templateUrl: './app.html',
  styleUrls: ['./app.css', './archive.css', './portfolio.css']
})
export class App implements OnInit {
  private readonly http = inject(HttpClient);
  readonly posts = signal<Post[]>(DEMO_POSTS);
  readonly activeCategory = signal<'TODO' | Category>('TODO');
  readonly darkMode = signal(false);
  readonly pages = MAIN_PAGES;
  readonly services = SERVICES;
  readonly activePage = signal<ArchivePage>(pageFromHash());
  readonly portfolioProjects = PORTFOLIO_PROJECTS;
  readonly workProjects = WORK_PROJECTS;
  readonly workFilters = WORK_FILTERS;
  readonly activeWork = signal<WorkFilter>('TODOS');
  private journalRequested = false;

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
    if (this.activePage() === 'journal') this.loadJournal();
  }

  private loadJournal(): void {
    if (this.journalRequested) return;
    this.journalRequested = true;
    this.http.get<Post[]>('/api/posts').subscribe({
      next: posts => this.posts.set(posts),
      error: () => this.posts.set(DEMO_POSTS)
    });
  }

  private activate(page: ArchivePage): void {
    this.activePage.set(page);
    if (page === 'journal') this.loadJournal();
    window.scrollTo(0, 0);
  }

  hideBrokenImage(event: Event): void {
    (event.target as HTMLImageElement).hidden = true;
  }

  navigate(event: MouseEvent, page: ArchivePage): void {
    // Preserve normal link behavior for opening a page in another tab/window.
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    if (window.location.hash !== '#' + page) {
      window.history.pushState(null, '', '#' + page);
    }
    this.activate(page);
  }

  @HostListener('window:hashchange')
  syncPage(): void {
    this.activate(pageFromHash());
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
}
