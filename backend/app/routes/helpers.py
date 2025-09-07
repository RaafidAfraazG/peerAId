from fastapi import APIRouter, HTTPException
from app.models import QuizSubmission, HelperResponse
from app.services.firebase_admin import DatabaseService
from datetime import datetime

router = APIRouter()

# Helper qualification quiz questions and scoring
QUIZ_QUESTIONS = [
    {
        "id": 1,
        "question": "How comfortable are you listening to others' problems without judgment?",
        "weight": 1.2,  # Higher weight for empathy
        "category": "empathy"
    },
    {
        "id": 2,
        "question": "Can you remain calm and supportive when someone shares thoughts of self-harm?",
        "weight": 1.5,  # Highest weight for crisis handling
        "category": "crisis_handling"
    },
    {
        "id": 3,
        "question": "Do you have experience helping friends or family with emotional difficulties?",
        "weight": 1.0,
        "category": "experience"
    },
    {
        "id": 4,
        "question": "Can you maintain appropriate boundaries while being supportive?",
        "weight": 1.3,  # Important for helper safety
        "category": "boundaries"
    },
    {
        "id": 5,
        "question": "Are you available to help students regularly (at least a few hours per week)?",
        "weight": 1.0,
        "category": "availability"
    }
]

@router.get("/quiz")
async def get_helper_quiz():
    """Get helper qualification quiz questions"""
    return {
        "questions": QUIZ_QUESTIONS,
        "instructions": [
            "Rate each question from 1-5 (1 = Not at all, 5 = Very much)",
            "You need a weighted score of 70% or higher to qualify",
            "This ensures you can provide safe, effective support",
            "You can retake the quiz after 24 hours if needed"
        ],
        "passing_score": 70,
        "time_limit": None  # No time limit for thoughtful answers
    }

@router.post("/quiz/submit")
async def submit_helper_quiz(quiz: QuizSubmission):
    """Submit helper qualification quiz and get verification results"""
    try:
        # Validate quiz submission
        if len(quiz.answers) != len(QUIZ_QUESTIONS):
            raise HTTPException(
                status_code=400, 
                detail=f"Expected {len(QUIZ_QUESTIONS)} answers, got {len(quiz.answers)}"
            )
        
        # Check if user exists
        user = await DatabaseService.get_user(quiz.user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Calculate weighted score
        weights = [q["weight"] for q in QUIZ_QUESTIONS]
        weighted_score = sum(answer * weight for answer, weight in zip(quiz.answers, weights))
        max_possible = sum(5 * weight for weight in weights)
        percentage = (weighted_score / max_possible) * 100
        
        # Determine qualification
        is_qualified = percentage >= 70  # 70% threshold
        
        # Create helper profile
        helper_data = {
            "user_id": quiz.user_id,
            "score": round(percentage, 1),
            "raw_score": weighted_score,
            "max_score": max_possible,
            "answers": quiz.answers,
            "verified_at": datetime.now().isoformat(),
            "badge": "verified_helper" if is_qualified else "needs_improvement",
            "status": "active" if is_qualified else "pending",
            "quiz_version": "1.0",
            "next_retake_allowed": datetime.now().isoformat() if not is_qualified else None
        }
        
        # Save helper verification results
        success = await DatabaseService.save_helper(helper_data)
        
        if not success:
            raise HTTPException(status_code=500, detail="Failed to save quiz results")
        
        # Prepare response based on qualification
        if is_qualified:
            return {
                "qualified": True,
                "score": helper_data["score"],
                "badge": helper_data["badge"],
                "message": "Congratulations! You're now a verified helper. You can start supporting fellow students.",
                "next_steps": [
                    "Browse posts from students who need support",
                    "Click 'Help This Student' to start a private chat",
                    "Remember: maintain confidentiality and appropriate boundaries",
                    "Escalate serious concerns to counselors immediately"
                ],
                "helper_guidelines": get_helper_guidelines()
            }
        else:
            return {
                "qualified": False,
                "score": helper_data["score"],
                "badge": helper_data["badge"],
                "message": f"Quiz score: {helper_data['score']}%. You need 70% to qualify as a helper.",
                "feedback": get_improvement_feedback(quiz.answers),
                "retake_info": "You can retake the quiz after 24 hours to improve your score."
            }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Quiz submission failed: {str(e)}")

@router.get("/verify/{user_id}")
async def get_helper_verification_status(user_id: str):
    """Check helper verification status for a user"""
    try:
        helper_data = await DatabaseService.get_helper(user_id)
        
        if not helper_data:
            return {
                "is_helper": False,
                "verified": False,
                "message": "Take the helper quiz to get verified"
            }
        
        return {
            "is_helper": helper_data.get("status") == "active",
            "verified": helper_data.get("status") == "active",
            "badge": helper_data.get("badge"),
            "score": helper_data.get("score"),
            "verified_at": helper_data.get("verified_at"),
            "status": helper_data.get("status")
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get verification status: {str(e)}")

@router.get("/dashboard/{helper_id}")
async def get_helper_dashboard(helper_id: str):
    """Get helper dashboard with stats and active assignments"""
    try:
        # Verify helper status
        helper_data = await DatabaseService.get_helper(helper_id)
        if not helper_data or helper_data.get("status") != "active":
            raise HTTPException(status_code=403, detail="Helper verification required")
        
        # Get helper statistics (would be calculated from actual data)
        stats = {
            "total_students_helped": 0,  # Would query actual chat data
            "active_chats": 0,
            "this_week_sessions": 0,
            "average_rating": 0.0,
            "total_session_time": "0 hours"
        }
        
        return {
            "helper_info": {
                "helper_id": helper_id,
                "badge": helper_data.get("badge"),
                "score": helper_data.get("score"),
                "verified_since": helper_data.get("verified_at")
            },
            "stats": stats,
            "guidelines": get_helper_guidelines(),
            "crisis_resources": get_crisis_resources()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get dashboard: {str(e)}")

@router.put("/status/{helper_id}")
async def update_helper_status(helper_id: str, status_data: dict):
    """Update helper availability status"""
    try:
        helper_data = await DatabaseService.get_helper(helper_id)
        if not helper_data:
            raise HTTPException(status_code=404, detail="Helper not found")
        
        new_status = status_data.get("availability", "available")
        if new_status not in ["available", "busy", "offline"]:
            raise HTTPException(status_code=400, detail="Invalid availability status")
        
        helper_data["availability"] = new_status
        helper_data["last_status_update"] = datetime.now().isoformat()
        
        success = await DatabaseService.save_helper(helper_data)
        
        if success:
            return {"success": True, "status": new_status}
        else:
            raise HTTPException(status_code=500, detail="Failed to update status")
            
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Status update failed: {str(e)}")

def get_improvement_feedback(answers):
    """Provide feedback for improving quiz scores"""
    feedback = []
    
    for i, (answer, question) in enumerate(zip(answers, QUIZ_QUESTIONS)):
        if answer < 4:  # Low score on this question
            category = question["category"]
            if category == "empathy":
                feedback.append("Consider developing active listening skills and practicing non-judgmental communication")
            elif category == "crisis_handling":
                feedback.append("Learn about crisis intervention techniques and when to escalate to professionals")
            elif category == "experience":
                feedback.append("Gain more experience supporting others or consider peer counseling training")
            elif category == "boundaries":
                feedback.append("Study healthy boundaries in helping relationships and self-care practices")
            elif category == "availability":
                feedback.append("Ensure you can commit adequate time to support students effectively")
    
    return feedback

def get_helper_guidelines():
    """Get helper guidelines and best practices"""
    return {
        "core_principles": [
            "Maintain complete confidentiality",
            "Listen without judgment",
            "Provide emotional support, not professional therapy",
            "Know when to escalate to counselors"
        ],
        "do": [
            "Use active listening techniques",
            "Validate feelings and experiences",
            "Encourage professional help when appropriate",
            "Take care of your own mental health"
        ],
        "dont": [
            "Give medical or psychiatric advice",
            "Share personal information",
            "Promise to keep dangerous secrets",
            "Try to 'fix' someone's problems"
        ],
        "crisis_signs": [
            "Mentions of suicide or self-harm",
            "Detailed plans for harming self or others",
            "Extreme hopelessness or despair",
            "Substance abuse with safety concerns"
        ]
    }

def get_crisis_resources():
    """Get crisis intervention resources"""
    return {
        "immediate_help": {
            "suicide_hotline": "988 Suicide & Crisis Lifeline",
            "crisis_text": "Text HOME to 741741",
            "emergency": "911"
        },
        "campus_resources": {
            "counseling_center": "Contact your campus counseling center",
            "student_health": "Student health services",
            "dean_of_students": "Dean of Students office"
        },
        "online_resources": [
            "Crisis Text Line: crisistextline.org",
            "National Suicide Prevention Lifeline: suicidepreventionlifeline.org",
            "Mental Health America: mhanational.org"
        ]
    }