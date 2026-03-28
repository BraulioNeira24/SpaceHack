import os
from functools import lru_cache

import ee


class EarthEngineInitializationError(RuntimeError):
    pass


@lru_cache(maxsize=1)
def init_earth_engine() -> None:
    project_id = os.getenv('EE_PROJECT_ID', 'hackspace-491604')
    service_account = os.getenv('EE_SERVICE_ACCOUNT', '').strip()
    private_key_path = os.getenv('EE_PRIVATE_KEY_PATH', '').strip()

    try:
        if service_account and private_key_path:
            credentials = ee.ServiceAccountCredentials(service_account, private_key_path)
            ee.Initialize(credentials=credentials, project=project_id)
        else:
            # Uses Application Default Credentials or local ee.Authenticate session.
            ee.Initialize(project=project_id)
    except Exception as exc:
        raise EarthEngineInitializationError(str(exc)) from exc


def no2_layer_map(start_date: str, end_date: str) -> dict:
    init_earth_engine()

    region = ee.Geometry.Rectangle([-80, -5, -75, 0])

    image = (
        ee.ImageCollection('COPERNICUS/S5P/NRTI/L3_NO2')
        .filterDate(start_date, end_date)
        .select('NO2_column_number_density')
        .mean()
        .clip(region)
    )

    vis = {
        'min': 0,
        'max': 0.0002,
        'palette': ['0a7d2c', 'ffe45e', 'f94144'],
    }

    map_id = image.getMapId(vis)

    return {
        'layerName': 'NO2 Ecuador Sentinel-5P',
        'tileUrl': map_id['tile_fetcher'].url_format,
        'attribution': 'Google Earth Engine / Copernicus Sentinel-5P',
    }


def verify_earth_engine_connection() -> tuple[bool, str]:
    try:
        init_earth_engine()
        # Forces a lightweight API call to confirm auth and connectivity.
        ee.Number(1).getInfo()
        return True, 'connected'
    except Exception as exc:
        return False, str(exc)
