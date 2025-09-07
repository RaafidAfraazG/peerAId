from fastapi import APIRouter, HTTPException
from app.models import UserRegister, UserResponse
from app.services.firebase_admin import DatabaseService
import uuid
from datetime import datetime

router = APIRouter()

@router.post("/register", response_model=dict)
async def register_user(user: UserRegister):
    """Register a new user with anonymous identity"""
    try:
        user_id = str(uuid.uuid4())
        anonymous_id = f"student_{uuid.uuid4().hex[:6]}"
        
        user_data = {
            "id": user_id,
            "email": user.email,
            "anonymous_id": anonymous_id,
            "is_helper": False,
            "created_at": datetime.now().isoformat(),
            "last_active": datetime.now().isoformat(),
            "status": "active"
        }
        
        success = await DatabaseService.save_user(user_data)
        
        if success:
            return {
                "success": True,
                "user_id": user_id,
                "anonymous_id": anonymous_id,
                "message": "Welcome to PeerAid! Your identity remains completely anonymous."
            }
        else:
            raise HTTPException(status_code=500, detail="Failed to create user account")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")

@router.post("/login")
async def login_user(credentials: dict):
    """Simple login (for demo purposes)"""
    email = credentials.get("email")
    password = credentials.get("password")
    
    if not email or not password:
        raise HTTPException(status_code=400, detail="Email and password required")
    
    # For demo: create user if doesn't exist
    try:
        user_register = UserRegister(email=email, password=password)
        return await register_user(user_register)
    except:
        raise HTTPException(status_code=401, detail="Invalid credentials")

@router.get("/profile/{user_id}")
async def get_user_profile(user_id: str):
    """Get user profile information"""
    try:
        user = await DatabaseService.get_user(user_id)
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Return safe profile info (no sensitive data)
        return {
            "user_id": user["id"],
            "anonymous_id": user["anonymous_id"],
            "is_helper": user.get("is_helper", False),
            "created_at": user["created_at"],
            "status": user.get("status", "active")
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get profile: {str(e)}")

@router.put("/profile/{user_id}")
async def update_user_profile(user_id: str, update_data: dict):
    """Update user profile (limited fields for security)"""
    try:
        user = await DatabaseService.get_user(user_id)
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Only allow updating certain fields
        allowed_fields = ["last_active"]
        
        user_data = user.copy()
        for field, value in update_data.items():
            if field in allowed_fields:
                user_data[field] = value
        
        user_data["last_active"] = datetime.now().isoformat()
        
        success = await DatabaseService.save_user(user_data)
        
        if success:
            return {"success": True, "message": "Profile updated"}
        else:
            raise HTTPException(status_code=500, detail="Failed to update profile")
            
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Update failed: {str(e)}")

@router.delete("/account/{user_id}")
async def deactivate_account(user_id: str):
    """Deactivate user account (soft delete)"""
    try:
        user = await DatabaseService.get_user(user_id)
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        user_data = user.copy()
        user_data["status"] = "deactivated"
        user_data["deactivated_at"] = datetime.now().isoformat()
        
        success = await DatabaseService.save_user(user_data)
        
        if success:
            return {
                "success": True, 
                "message": "Account deactivated. All your anonymous posts remain private."
            }
        else:
            raise HTTPException(status_code=500, detail="Failed to deactivate account")
            
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Deactivation failed: {str(e)}")