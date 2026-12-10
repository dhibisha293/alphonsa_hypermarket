from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from app.database import supabase
from app.middleware.auth import RequireRole
from app.utils.responses import ok

router = APIRouter(prefix="/admin", tags=["Admin Delivery"], dependencies=[Depends(RequireRole(["SUPER_ADMIN"]))])

class DeliveryAssignmentCreate(BaseModel):
    order_id: str
    staff_user_id: str
    notes: Optional[str] = None

class DeliveryAssignmentUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None

@router.get("/delivery")
async def list_delivery_assignments():
    try:
        res = (
            supabase.table("delivery_assignments")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )
        assignments = res.data or []
        if assignments:
            order_ids = list({a["order_id"] for a in assignments if a.get("order_id")})
            staff_ids = list({a["staff_user_id"] for a in assignments if a.get("staff_user_id")})
            orders_map = {}
            profiles_map = {}
            if order_ids:
                ord_res = supabase.table("orders").select("id, order_number, delivery_address, total, status").in_("id", order_ids).execute()
                orders_map = {o["id"]: o for o in (ord_res.data or [])}
            if staff_ids:
                prof_res = supabase.table("profiles").select("id, full_name").in_("id", staff_ids).execute()
                profiles_map = {p["id"]: p for p in (prof_res.data or [])}
            for a in assignments:
                a["orders"] = orders_map.get(a.get("order_id"))
                a["profiles"] = profiles_map.get(a.get("staff_user_id"))
        return ok(data=assignments)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/delivery/staff")
async def get_delivery_staff():
    try:
        # Fetch staff members with DELIVERY_STAFF role
        res = supabase.table("staff_roles").select("user_id").eq("role", "DELIVERY_STAFF").execute()
        staff_user_ids = [s["user_id"] for s in res.data or []]
        
        staff = []
        if staff_user_ids:
            prof_res = supabase.table("profiles").select("id, full_name").in_("id", staff_user_ids).execute()
            staff = prof_res.data or []
            
        return ok(data=staff)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/delivery/staff")
async def create_delivery_staff(data: dict):
    try:
        full_name = (data.get("full_name") or "").strip()
        email = (data.get("email") or "").strip()
        password = data.get("password") or "Password123"
        if not full_name or not email:
            raise HTTPException(status_code=400, detail="Full name and email are required")

        auth_res = supabase.auth.admin.create_user({
            "email": email,
            "password": password,
            "email_confirm": True,
            "user_metadata": {"full_name": full_name}
        })
        uid = auth_res.user.id
        supabase.table("profiles").update({"full_name": full_name}).eq("id", uid).execute()
        supabase.table("staff_roles").insert({"user_id": uid, "role": "DELIVERY_STAFF"}).execute()
        return ok(data={"id": uid, "full_name": full_name, "email": email}, message="Delivery staff created successfully")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/delivery")
async def assign_delivery(data: DeliveryAssignmentCreate):
    try:
        payload = data.dict(exclude_unset=True)
        res = supabase.table("delivery_assignments").insert(payload).execute()
        if not res.data:
            raise HTTPException(status_code=400, detail="Failed to assign delivery")
        
        return ok(data=res.data[0], message="Delivery assigned successfully")
    except Exception as e:
        if 'duplicate key' in str(e).lower():
            raise HTTPException(status_code=400, detail="Delivery already assigned for this order")
        raise HTTPException(status_code=500, detail=str(e))

@router.patch("/delivery/{assignment_id}")
async def update_delivery(assignment_id: str, data: DeliveryAssignmentUpdate):
    try:
        payload = data.dict(exclude_unset=True)
        if not payload:
            return ok(message="No changes provided")
        res = supabase.table("delivery_assignments").update(payload).eq("id", assignment_id).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Assignment not found")

        assignment = res.data[0]
        new_delivery_status = payload.get("status")
        order_id = assignment.get("order_id")
        if order_id and new_delivery_status:
            status_map = {
                "ASSIGNED": "confirmed",
                "ACCEPTED": "confirmed",
                "PICKED_UP": "packing",
                "OUT_FOR_DELIVERY": "dispatched",
                "DELIVERED": "delivered",
            }
            mapped_order_status = status_map.get(new_delivery_status)
            if mapped_order_status:
                order_update = {"status": mapped_order_status}
                if new_delivery_status == "DELIVERED":
                    order_res = supabase.table("orders").select("payment_method").eq("id", order_id).maybe_single().execute()
                    if order_res.data and (order_res.data.get("payment_method") or "").upper() == "COD":
                        order_update["payment_status"] = "PAID"
                supabase.table("orders").update(order_update).eq("id", order_id).execute()

        return ok(data=assignment, message="Delivery updated successfully")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/delivery/{assignment_id}")
async def unassign_delivery(assignment_id: str):
    try:
        res = supabase.table("delivery_assignments").delete().eq("id", assignment_id).execute()
        return ok(message="Delivery unassigned successfully")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
