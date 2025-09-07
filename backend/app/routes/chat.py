from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException
from app.models import ChatStart, MessageCreate
from app.services.firebase_admin import DatabaseService
from app.services.ai_moderator import AIModeration
import json
import uuid
from datetime import datetime
from typing import Dict

router = APIRouter()

# Active WebSocket connections
active_connections: Dict[str, WebSocket] = {}

@router.post("/start")
async def start_chat_session(chat_request: ChatStart):
    """Start a new chat session between helper and student"""
    try:
        # Verify helper status
        helper_data = await DatabaseService.get_helper(chat_request.helper_id)
        if not helper_data or helper_data.get("status") != "active":
            raise HTTPException(status_code=403, detail="Helper verification required")
        
        chat_id = str(uuid.uuid4())
        
        chat_data = {
            "id": chat_id,
            "post_id": chat_request.post_id,
            "helper_id": chat_request.helper_id,
            "student_id": chat_request.student_id,
            "messages": [],
            "started_at": datetime.now().isoformat(),
            "status": "active",
            "last_activity": datetime.now().isoformat(),
            "helper_info": {
                "badge": helper_data.get("badge"),
                "score": helper_data.get("score")
            }
        }
        
        success = await DatabaseService.save_chat(chat_data)
        
        if not success:
            raise HTTPException(status_code=500, detail="Failed to create chat session")
        
        return {
            "success": True,
            "chat_id": chat_id,
            "message": "Chat session started. Both participants will remain anonymous.",
            "guidelines": {
                "for_helper": [
                    "Listen actively and without judgment",
                    "Maintain confidentiality",
                    "Escalate if you notice crisis signs",
                    "End session if you feel overwhelmed"
                ],
                "for_student": [
                    "Share what feels comfortable",
                    "You can end the chat anytime",
                    "Helper is a fellow student, not a therapist",
                    "Crisis resources are available 24/7"
                ]
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to start chat: {str(e)}")

@router.get("/{chat_id}/messages")
async def get_chat_messages(chat_id: str, user_id: str):
    """Get messages from a chat session"""
    try:
        # This would typically query the chat messages from database
        # For now, return empty array as messages are handled via WebSocket
        return {
            "chat_id": chat_id,
            "messages": [],
            "status": "active",
            "participant_count": len([conn for conn in active_connections.values()])
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get messages: {str(e)}")

@router.put("/{chat_id}/end")
async def end_chat_session(chat_id: str, end_data: dict):
    """End a chat session"""
    try:
        user_id = end_data.get("user_id")
        reason = end_data.get("reason", "session_completed")
        
        # Update chat status (would query from database in real implementation)
        chat_update = {
            "status": "ended",
            "ended_at": datetime.now().isoformat(),
            "ended_by": user_id,
            "end_reason": reason,
            "session_duration": "calculated_duration"  # Would calculate actual duration
        }
        
        # Close WebSocket connections for this chat
        if chat_id in active_connections:
            try:
                await active_connections[chat_id].close()
                del active_connections[chat_id]
            except:
                pass
        
        return {
            "success": True,
            "message": "Chat session ended",
            "follow_up": {
                "for_student": [
                    "Remember: you're not alone",
                    "Consider reaching out to campus counseling",
                    "Crisis resources are available 24/7"
                ],
                "for_helper": [
                    "Great work supporting a fellow student",
                    "Take time for self-care",
                    "Debrief with a counselor if needed"
                ]
            },
            "resources": AIModeration.get_crisis_resources()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to end chat: {str(e)}")

@router.websocket("/ws/{chat_id}")
async def websocket_chat_endpoint(websocket: WebSocket, chat_id: str):
    """WebSocket endpoint for real-time chat"""
    await websocket.accept()
    active_connections[chat_id] = websocket
    
    try:
        while True:
            # Receive message from WebSocket
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            # Validate required fields
            if not all(k in message_data for k in ["content", "sender_id"]):
                await websocket.send_text(json.dumps({
                    "error": "Missing required fields: content, sender_id"
                }))
                continue
            
            # AI moderation check
            moderation_result = await AIModeration.check_content(message_data["content"])
            is_high_risk = moderation_result["is_high_risk"]
            
            # Create message object
            message = {
                "id": str(uuid.uuid4()),
                "content": message_data["content"],
                "sender_id": message_data["sender_id"],
                "chat_id": chat_id,
                "timestamp": datetime.now().isoformat(),
                "is_high_risk": is_high_risk,
                "moderation": moderation_result
            }
            
            # Handle high-risk messages
            if is_high_risk:
                confidence = moderation_result['confidence']
                print(f"🚨 HIGH RISK MESSAGE in chat {chat_id} (confidence: {confidence:.2f})")
                
                # Add alert to message
                message["alert"] = {
                    "level": "high" if confidence > 0.8 else "medium",
                    "message": "Message flagged for review - crisis resources sent",
                    "confidence": confidence,
                    "resources_sent": True
                }
                
                # Save alert for counselor review
                alert_data = {
                    "chat_id": chat_id,
                    "message_id": message["id"],
                    "type": "high_risk_message",
                    "confidence": confidence,
                    "method": moderation_result["method"],
                    "created_at": datetime.now().isoformat(),
                    "status": "pending_review",
                    "sender_id": message_data["sender_id"]
                }
                await DatabaseService.save_alert(alert_data)
                
                # Send crisis resources to both participants
                crisis_resources = AIModeration.get_crisis_resources()
                crisis_message = {
                    "id": str(uuid.uuid4()),
                    "type": "system_message",
                    "content": "Crisis resources have been shared due to safety concerns.",
                    "timestamp": datetime.now().isoformat(),
                    "crisis_resources": crisis_resources,
                    "is_crisis_intervention": True
                }
                
                await websocket.send_text(json.dumps(crisis_message))
            
            # Store message in database
            await DatabaseService.update_chat_messages(chat_id, message)
            
            # Send message back to WebSocket (for confirmation and to other participants)
            await websocket.send_text(json.dumps(message))
            
    except WebSocketDisconnect:
        # Clean up connection when user disconnects
        if chat_id in active_connections:
            del active_connections[chat_id]
        print(f"WebSocket disconnected for chat {chat_id}")
        
    except Exception as e:
        print(f"WebSocket error in chat {chat_id}: {e}")
        if chat_id in active_connections:
            try:
                await websocket.send_text(json.dumps({
                    "error": "Connection error occurred",
                    "message": "Please refresh and try again"
                }))
            except:
                pass
            finally:
                if chat_id in active_connections:
                    del active_connections[chat_id]

@router.get("/active")
async def get_active_chats():
    """Get count of active chat sessions"""
    try:
        return {
            "active_connections": len(active_connections),
            "chat_sessions": list(active_connections.keys())
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get active chats: {str(e)}")

@router.post("/{chat_id}/report")
async def report_chat_issue(chat_id: str, report_data: dict):
    """Report inappropriate behavior or safety concerns in chat"""
    try:
        report_id = str(uuid.uuid4())
        
        report = {
            "id": report_id,
            "chat_id": chat_id,
            "reported_by": report_data.get("user_id"),
            "reason": report_data.get("reason"),
            "description": report_data.get("description", ""),
            "reported_at": datetime.now().isoformat(),
            "status": "pending_review",
            "priority": "high" if "safety" in report_data.get("reason", "").lower() else "medium"
        }
        
        # Save report as alert
        await DatabaseService.save_alert(report)
        
        # If safety concern, immediately end chat
        if "safety" in report_data.get("reason", "").lower():
            if chat_id in active_connections:
                try:
                    await active_connections[chat_id].close()
                    del active_connections[chat_id]
                except:
                    pass
        
        return {
            "success": True,
            "report_id": report_id,
            "message": "Report submitted. Moderators have been notified.",
            "next_steps": [
                "Chat will be reviewed by counselors",
                "You may be contacted for additional information",
                "Crisis resources are available if needed"
            ],
            "crisis_resources": AIModeration.get_crisis_resources()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to submit report: {str(e)}")