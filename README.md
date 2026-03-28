# Algoritmo React Earth

Prototipo React organizado en modulos, conservando la distribucion del diseno original:

- Sidebar con 3 vistas: Viaje de Ahorro, Calculo de Ruta, Establecimientos.
- Mapa reemplazado por Google Maps en modo satelital (estilo Google Earth).
- Ruta calculada con trazado ortogonal (segmentos cuadrados por coordenadas) y evasion de nudos.
- Capa de Google Earth Engine (NO2 Sentinel-5P) servida por backend seguro.
- Dataset local de puertos conectados al Golfo de Guayaquil sin dependencia de API paga.

## Requisitos

- Node.js 20+
- API key de Google Maps JavaScript API
- Python 3.10+
- Credenciales de Earth Engine activas en tu entorno (ADC, `ee.Authenticate` o service account)

## Ejecucion

1. Copia variables de entorno:

```bash
cp .env.example .env
```

2. Coloca tu key en `.env`:

```bash
VITE_GOOGLE_MAPS_API_KEY=TU_API_KEY
VITE_API_BASE_URL=http://localhost:8000
```

3. Configura backend Earth Engine:

```bash
cd backend
python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt
cp .env.example .env
```

4. Inicia backend:

```bash
cd backend
python -m uvicorn app.main:app --reload --port 8000
```

5. Inicia frontend:

```bash
npm install
npm run dev
```

## Variables del backend

Archivo: `backend/.env`

- `EE_PROJECT_ID`: ID del proyecto GCP (ya configurado: `hackspace-491604`).
- `EE_SERVICE_ACCOUNT` y `EE_PRIVATE_KEY_PATH`: opcionales si usas service account.
- `CORS_ORIGIN`: origen permitido del frontend.

Si dejas vacio `EE_SERVICE_ACCOUNT`, el backend intenta inicializar Earth Engine con credenciales locales ya autenticadas.

## Build

```bash
npm run build
```

## Dataset local de puertos

Archivo: `src/data/ports-golfo-guayaquil.geojson`

Contenido:

- Puertos/terminales de Guayaquil, Posorja, Puerto Bolivar e Isla Puna.
- Campos: `name`, `city`, `unlocode`, `kind`, `traffic_score`, `confidence`.
- Formato geoespacial WGS84 (lat/lng).

Fuentes usadas para consolidar la base local:

- UN/LOCODE Ecuador.
- Cartografia y ubicaciones publicadas por operadores portuarios.
- OpenStreetMap y Wikidata para georreferenciacion.

Nota: es una base inicial local, util para prototipado y analisis logistico cuando no se dispone de una API gratuita.
