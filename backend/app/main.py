from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import auth, chat, posts, helpers
from app.utils.config import get_settings
from app.services.firebase_admin import initialize_firebase
from app.services.ai_moderator import initialize_ai_moderation
import uvicorn

# Initialize services
firebase_enabled = initialize_firebase()
ai_enabled = initialize_ai_moderation()

# Create FastAPI app
app = FastAPI(
    title="PeerAid API",
    version="2.0.0",
    description="Anonymous Student Guidance Platform with AI Safety Monitoring"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(posts.router, prefix="/posts", tags=["Posts"])
app.include_router(helpers.router, prefix="/helpers", tags=["Helpers"])
app.include_router(chat.router, prefix="/chat", tags=["Chat"])

@app.get("/")
async def root():
    return {
        "message": "PeerAid API - Anonymous Student Guidance Platform",
        "version": "2.0.0",
        "features": {
            "firebase": firebase_enabled,
            "ai_moderation": ai_enabled,
            "websockets": True
        },
        "status": "ready"
    }

@app.get("/health")
async def health_check():
    from datetime import datetime
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "services": {
            "firebase": firebase_enabled,
            "ai_moderation": ai_enabled
        }
    }

if __name__ == "__main__":
    settings = get_settings()
    print("🚀 Starting PeerAid API...")
    print(f"🔥 Firebase: {'✅ Connected' if firebase_enabled else '📱 In-memory'}")
    print(f"🧠 AI Moderation: {'✅ Enhanced' if ai_enabled else '🔍 Keywords'}")
    uvicorn.run(
        "main:app", 
        host="0.0.0.0", 
        port=8000, 
        reload=True
    )