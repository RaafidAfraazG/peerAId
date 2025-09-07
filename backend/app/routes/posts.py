from fastapi import APIRouter, HTTPException
from app.models import PostCreate, PostResponse
from app.services.firebase_admin import DatabaseService
from app.services.ai_moderator import AIModeration
import uuid
from datetime import datetime
from typing import List

router = APIRouter()

@router.post("/", response_model=dict)
async def create_post(post: PostCreate):
    """Create a new anonymous post with AI safety moderation"""
    try:
        post_id = str(uuid.uuid4())
        
        # AI Moderation check
        moderation_result = await AIModeration.check_content(f"{post.title} {post.content}")
        is_high_risk = moderation_result["is_high_risk"]
        confidence = moderation_result["confidence"]
        
        # Generate anonymous ID if not provided
        anonymous_id = post.anonymous_id or f"student_{uuid.uuid4().hex[:6]}"
        
        post_data = {
            "id": post_id,
            "title": post.title,
            "content": post.content,
            "category": post.category,
            "anonymous_id": anonymous_id,
            "created_at": datetime.now().isoformat(),
            "is_high_risk": is_high_risk,
            "status": "flagged" if is_high_risk else "active",
            "moderation": moderation_result,
            "responses": [],
            "view_count": 0
        }
        
        success = await DatabaseService.save_post(post_data)
        
        # Handle high-risk content
        if is_high_risk:
            # Log alert for monitoring
            alert_msg = f"🚨 HIGH RISK POST DETECTED: {post_id}"
            print(alert_msg)
            print(f"📊 Confidence: {confidence:.2f} | Method: {moderation_result['method']}")
            print(f"📝 Preview: {post.title[:30]}...")
            
            # Save alert for counselor review
            alert_data = {
                "post_id": post_id,
                "type": "high_risk_content",
                "confidence": confidence,
                "method": moderation_result["method"],
                "created_at": datetime.now().isoformat(),
                "status": "pending_review",
                "content_preview": f"{post.title[:50]}...",
                "anonymous_id": anonymous_id
            }
            await DatabaseService.save_alert(alert_data)
            
            # Provide crisis resources
            crisis_resources = AIModeration.get_crisis_resources()
            
            return {
                "success": success,
                "post_id": post_id,
                "flagged": True,
                "confidence": confidence,
                "method": moderation_result["method"],
                "message": "⚠️ Your post indicates you may need immediate support. A counselor will be notified.",
                "crisis_resources": crisis_resources,
                "escalated": AIModeration.should_escalate(moderation_result)
            }
        
        return {
            "success": success,
            "post_id": post_id,
            "flagged": False,
            "confidence": confidence,
            "method": moderation_result["method"],
            "message": "✅ Post created successfully! Your identity remains anonymous."
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create post: {str(e)}")

@router.get("/", response_model=dict)
async def get_posts(limit: int = 20, category: str = None):
    """Get list of active posts for helpers to respond to"""
    try:
        posts = await DatabaseService.get_posts(limit=limit)
        
        # Filter by category if specified
        if category and category != "all":
            posts = [p for p in posts if p.get("category") == category]
        
        # Sort by created_at (newest first)
        posts.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        
        return {
            "posts": posts[:limit],
            "count": len(posts),
            "categories": ["academic", "social", "anxiety", "depression", "other"]
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get posts: {str(e)}")

@router.get("/{post_id}")
async def get_post_by_id(post_id: str):
    """Get specific post by ID (for helpers)"""
    try:
        posts = await DatabaseService.get_posts()
        post = next((p for p in posts if p.get("id") == post_id), None)
        
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")
        
        # Increment view count
        post["view_count"] = post.get("view_count", 0) + 1
        await DatabaseService.save_post(post)
        
        return post
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get post: {str(e)}")

@router.put("/{post_id}/status")
async def update_post_status(post_id: str, status_data: dict):
    """Update post status (for admin/counselor use)"""
    try:
        posts = await DatabaseService.get_posts()
        post = next((p for p in posts if p.get("id") == post_id), None)
        
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")
        
        new_status = status_data.get("status")
        if new_status not in ["active", "flagged", "resolved", "archived"]:
            raise HTTPException(status_code=400, detail="Invalid status")
        
        post["status"] = new_status
        post["updated_at"] = datetime.now().isoformat()
        
        if "counselor_notes" in status_data:
            post["counselor_notes"] = status_data["counselor_notes"]
        
        success = await DatabaseService.save_post(post)
        
        if success:
            return {"success": True, "message": f"Post status updated to {new_status}"}
        else:
            raise HTTPException(status_code=500, detail="Failed to update post")
            
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update post: {str(e)}")

@router.delete("/{post_id}")
async def delete_post(post_id: str, user_data: dict):
    """Soft delete a post (mark as archived)"""
    try:
        posts = await DatabaseService.get_posts()
        post = next((p for p in posts if p.get("id") == post_id), None)
        
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")
        
        # Only allow deletion by the original poster or admin
        if post.get("anonymous_id") != user_data.get("anonymous_id"):
            raise HTTPException(status_code=403, detail="Not authorized to delete this post")
        
        post["status"] = "archived"
        post["deleted_at"] = datetime.now().isoformat()
        
        success = await DatabaseService.save_post(post)
        
        if success:
            return {"success": True, "message": "Post archived successfully"}
        else:
            raise HTTPException(status_code=500, detail="Failed to archive post")
            
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete post: {str(e)}")

@router.get("/stats/overview")
async def get_posts_stats():
    """Get posts statistics for admin dashboard"""
    try:
        stats = await DatabaseService.get_stats()
        return {
            "total_posts": stats["total_posts"],
            "safety_alerts": stats["safety_alerts"],
            "categories": {
                "academic": 0,  # Would need to calculate from actual data
                "social": 0,
                "anxiety": 0,
                "depression": 0,
                "other": 0
            },
            "status_breakdown": {
                "active": 0,  # Would calculate from actual data
                "flagged": stats["safety_alerts"],
                "resolved": 0,
                "archived": 0
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get stats: {str(e)}")