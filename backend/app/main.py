import os
from datetime import date

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.services.earth_engine import (
    EarthEngineInitializationError,
    no2_layer_map,
    verify_earth_engine_connection,
)

load_dotenv()

app = FastAPI(title='Algoritmo Earth Engine Backend', version='1.0.0')

cors_origin = os.getenv('CORS_ORIGIN', 'http://localhost:5173')
app.add_middleware(
    CORSMiddleware,
    allow_origins=[cors_origin],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.state.ee_connected = False
app.state.ee_detail = 'not_checked'


@app.on_event('startup')
def startup_earth_engine_check() -> None:
    connected, detail = verify_earth_engine_connection()
    app.state.ee_connected = connected
    app.state.ee_detail = detail


@app.get('/health')
def health() -> dict:
    return {
        'status': 'ok',
        'earthEngine': {
            'connected': app.state.ee_connected,
            'detail': app.state.ee_detail,
        },
    }


@app.get('/api/ee/map/no2')
def get_no2_map(startDate: str = '2023-01-01', endDate: str | None = None) -> dict:
    if endDate is None:
        endDate = date.today().isoformat()

    try:
        return no2_layer_map(startDate, endDate)
    except EarthEngineInitializationError as exc:
        raise HTTPException(
            status_code=500,
            detail=f'Error inicializando Earth Engine: {exc}',
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f'Error generando capa Earth Engine: {exc}',
        ) from exc


if __name__ == '__main__':
    import uvicorn

    port = int(os.getenv('BACKEND_PORT', '8000'))
    uvicorn.run('app.main:app', host='0.0.0.0', port=port, reload=True)
