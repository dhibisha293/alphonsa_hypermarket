from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.database import supabase
from app.middleware.auth import get_current_user
from app.utils.responses import ok

router = APIRouter(prefix="/delivery", tags=["Delivery Portal"])


class DeliveryStatusUpdate(BaseModel):
    status: str
    notes: Optional[str] = None


@router.get("/my-orders")
async def get_my_deliveries(user=Depends(get_current_user)):
    res = (
        supabase.table("delivery_assignments")
        .select("*, orders(id, order_number, total, status, payment_method, payment_status, created_at, order_items(product_name, quantity, unit_price))")
        .eq("staff_user_id", str(user.id))
        .execute()
    )
    return ok(data=res.data or [])


@router.patch("/my-orders/{assignment_id}")
async def update_my_delivery(assignment_id: str, body: DeliveryStatusUpdate, user=Depends(get_current_user)):
    existing = (
        supabase.table("delivery_assignments")
        .select("*")
        .eq("id", assignment_id)
        .eq("staff_user_id", str(user.id))
        .maybe_single()
        .execute()
    )
    if not existing.data:
        raise HTTPException(status_code=404, detail="Delivery assignment not found")

    update_payload = {"status": body.status}
    if body.notes is not None:
        update_payload["notes"] = body.notes

    res = (
        supabase.table("delivery_assignments")
        .update(update_payload)
        .eq("id", assignment_id)
        .execute()
    )
    assignment = res.data[0]
    order_id = assignment.get("order_id")
    status_map = {
        "ASSIGNED": "confirmed",
        "ACCEPTED": "confirmed",
        "PICKED_UP": "packing",
        "OUT_FOR_DELIVERY": "dispatched",
        "DELIVERED": "delivered",
    }
    mapped = status_map.get(body.status)
    if order_id and mapped:
        order_update = {"status": mapped}
        if body.status == "DELIVERED":
            order_res = supabase.table("orders").select("payment_method").eq("id", order_id).maybe_single().execute()
            if order_res.data and (order_res.data.get("payment_method") or "").upper() == "COD":
                order_update["payment_status"] = "PAID"
        supabase.table("orders").update(order_update).eq("id", order_id).execute()

    return ok(data=assignment, message="Delivery status updated")
