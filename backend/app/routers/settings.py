import json
from pathlib import Path
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.middleware.auth import get_current_user
from app.utils.responses import ok

router = APIRouter(tags=["Settings"])

SETTINGS_FILE = Path(__file__).resolve().parent.parent.parent / "store_settings.json"
DEFAULT_SETTINGS = {
    "storeName": "Alphonsa Hypermarket",
    "location": "Kattathurai, Kanyakumari",
    "helpline": "1800-123-4567",
    "deliveryRadiusKm": 3,
    "deliveryFee": 40,
    "freeDeliveryAbove": 499,
    "codEnabled": True,
}


class StoreSettingsPayload(BaseModel):
    storeName: str
    location: str = "Kattathurai, Kanyakumari"
    helpline: str
    deliveryRadiusKm: int = 3
    deliveryFee: float = 40
    freeDeliveryAbove: float = 499
    codEnabled: bool = True


def _read_settings():
    if SETTINGS_FILE.exists():
        try:
            return {**DEFAULT_SETTINGS, **json.loads(SETTINGS_FILE.read_text(encoding="utf-8"))}
        except Exception:
            pass
    return DEFAULT_SETTINGS


@router.get("/settings")
async def get_store_settings():
    return ok(data=_read_settings())


@router.put("/admin/settings")
async def update_store_settings(body: StoreSettingsPayload, _=Depends(get_current_user)):
    data = body.model_dump()
    SETTINGS_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")
    return ok(data=data, message="Store settings saved")
