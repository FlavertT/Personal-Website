# FLAVERTT · Portfolio profesional

Portfolio de Flavio Sistro: producción audiovisual, fotografía, desarrollo web, comunicación digital y proyectos de formación técnica. El journal y el manifiesto quedan como un archivo personal secundario.

## Estructura

- `frontend/`: Angular 21, pestañas de navegación, diseño adaptable, filtros de portfolio y tema claro/oscuro.
- `backend/`: Java 21 + Spring Boot, API de artículos y suscripciones heredada. La web pública tiene contacto por email y LinkedIn; no simula altas de newsletter.

## Completar los casos

Los datos editables están en `frontend/src/app/app.ts`:

- `PORTFOLIO_PROJECTS`: objetivo, trabajo realizado, material disponible, tecnologías, enlaces y, cuando estén verificados, año y resultado.
- `WORK_PROJECTS`: nombre del caso, descripción y galería. Se pueden añadir `client`, `year`, `role`, `deliverable` y `result` cuando haya información confirmada y autorización para publicarla. Los campos ausentes no se muestran.
- `SERVICES`: servicios y ejemplos de trabajos.

No completar los campos con clientes, testimonios o métricas ficticias. El material del showreel se incorporará cuando se disponga de los archivos y derechos correspondientes.

## Desarrollo

Frontend:

```bash
cd frontend
npm ci
npm start
```

Backend (opcional para el journal):

```bash
cd backend
mvn spring-boot:run
```

Angular queda disponible en `http://localhost:4200` y redirige `/api` a Spring Boot en `http://localhost:8080`.

Validación:

```bash
cd frontend
npm run build
npm test -- --watch=false
```

Los cambios en `main` se despliegan mediante GitHub Actions a GitHub Pages.
