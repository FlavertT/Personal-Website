# FLV Journal

Maqueta full stack para un sitio personal y profesional sobre moda, cine, interiores y estilo.

## Estructura

- `frontend/`: Angular 21, diseño responsive, filtros, tema oscuro y formulario de newsletter.
- `backend/`: Java 21 + Spring Boot, API de artículos y suscripciones.

## Desarrollo

Frontend:

```bash
cd frontend
npm install
npm start
```

Backend:

```bash
cd backend
mvn spring-boot:run
```

Angular queda disponible en `http://localhost:4200` y redirige `/api` a Spring Boot en `http://localhost:8080`.
