# LogiHaul (algoritmo-react-earth)

LogiHaul is a React + Vite web app for maritime route analysis, emissions estimation, and satellite context validation (Sentinel-5P NO2 + VIIRS), with a FastAPI backend for Earth Engine data.

## What this project includes

- Frontend with 3 main views: Savings, Route Calculation, and Establishments.
- Google Maps satellite visualization (Google Earth style).
- Maritime route planning with corridor-based routing and ship-type comparison.
- Earth Engine-backed NO2 layer served from a secure backend endpoint.
- Local port dataset for Gulf of Guayaquil logistics analysis.

## Prerequisites

- Node.js 20+
- npm 10+
- Python 3.10+
- Google Maps JavaScript API key
- Google Earth Engine credentials (ADC, `ee.Authenticate`, or service account)

## 1. Clone the repository

```bash
git clone https://github.com/BraulioNeira24/SpaceHack.git
cd SpaceHack/algoritmo-react-earth
```

## 2. Configure frontend environment

Create a `.env` file in the project root (`algoritmo-react-earth/.env`) with:

```env
VITE_GOOGLE_MAPS_API_KEY=YOUR_GOOGLE_MAPS_API_KEY
VITE_API_BASE_URL=http://localhost:8000
```

## 3. Install frontend dependencies

```bash
npm install
```

## 4. Configure backend environment

Go to the backend folder and set up Python dependencies.

### Windows (PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

### macOS / Linux

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` if needed:

```env
EE_PROJECT_ID=hackspace-491604
EE_SERVICE_ACCOUNT=
EE_PRIVATE_KEY_PATH=
CORS_ORIGIN=http://localhost:5173
BACKEND_PORT=8000
```

Notes:
- If `EE_SERVICE_ACCOUNT` is empty, the backend will try local authenticated Earth Engine credentials.
- Keep `CORS_ORIGIN` aligned with your frontend dev URL.

## 5. Run the backend

From `algoritmo-react-earth/backend`:

```bash
python -m uvicorn app.main:app --reload --port 8000
```

Backend default URL:
- `http://localhost:8000`

## 6. Run the frontend

Open a second terminal in `algoritmo-react-earth` and run:

```bash
npm run dev
```

Frontend default URL:
- `http://localhost:5173`

## 7. Build for production

From `algoritmo-react-earth`:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Quick troubleshooting

- If map tiles do not load:
  - Verify `VITE_GOOGLE_MAPS_API_KEY` is valid and API restrictions allow your local host.
- If NO2/satellite data fails:
  - Confirm backend is running and `VITE_API_BASE_URL` points to it.
  - Verify Earth Engine authentication is available in your environment.
- If CORS errors appear:
  - Ensure `backend/.env` has `CORS_ORIGIN=http://localhost:5173` (or your current frontend origin).

## Data reference

Local port dataset:
- `src/data/ports-golfo-guayaquil.geojson`

Fields include:
- `name`, `city`, `unlocode`, `kind`, `traffic_score`, `confidence`
