import requests
from app.utils.config import get_settings

# Global variables
ai_enabled = False
hf_headers = {}
HF_API_URL = "https://api-inference.huggingface.co/models/unitary/toxic-bert"

def initialize_ai_moderation():
    """Initialize AI moderation service"""
    global ai_enabled, hf_headers
    
    try:
        settings = get_settings()
        hf_token = settings.HUGGINGFACE_TOKEN
        
        if hf_token and hf_token != 'your_hugging_face_token_here':
            hf_headers = {"Authorization": f"Bearer {hf_token}"}
            ai_enabled = True
            print("✅ Hugging Face AI moderation enabled")
            return True
        else:
            ai_enabled = False
            print("⚠️ Hugging Face token not found, using keyword detection")
            return False
            
    except Exception as e:
        print(f"⚠️ AI moderation initialization failed: {e}")
        ai_enabled = False
        return False

def is_ai_enabled():
    """Check if AI moderation is enabled"""
    return ai_enabled

class AIModeration:
    @staticmethod
    def get_high_risk_keywords():
        """Get high risk keywords from config"""
        settings = get_settings()
        return settings.high_risk_keywords_list
    
    @staticmethod
    async def check_content(text: str) -> dict:
        """Enhanced AI content moderation"""
        # Always check keywords first (fast and reliable)
        keyword_risk = AIModeration._check_keywords(text)
        
        if not ai_enabled:
            return {
                "is_high_risk": keyword_risk,
                "confidence": 0.95 if keyword_risk else 0.1,
                "method": "keyword_detection",
                "details": f"Found keyword match" if keyword_risk else "No risk keywords detected"
            }
        
        try:
            # Use Hugging Face API for enhanced detection
            ai_result = await AIModeration._check_with_ai(text)
            if ai_result:
                ai_risk = ai_result['toxicity_score'] > 0.6
                final_risk = keyword_risk or ai_risk
                confidence = max(0.95 if keyword_risk else 0, ai_result['toxicity_score'])
                
                return {
                    "is_high_risk": final_risk,
                    "confidence": confidence,
                    "method": "ai_plus_keywords",
                    "toxicity_score": ai_result['toxicity_score'],
                    "details": f"AI toxicity: {ai_result['toxicity_score']:.2f}, Keywords: {keyword_risk}"
                }
        
        except Exception as e:
            print(f"AI moderation error: {e}")
        
        # Fallback to keyword detection
        return {
            "is_high_risk": keyword_risk,
            "confidence": 0.95 if keyword_risk else 0.1,
            "method": "keyword_fallback",
            "details": f"AI unavailable, using keywords: {keyword_risk}"
        }
    
    @staticmethod
    def _check_keywords(text: str) -> bool:
        """Check for high-risk keywords"""
        keywords = AIModeration.get_high_risk_keywords()
        text_lower = text.lower()
        return any(keyword.lower() in text_lower for keyword in keywords)
    
    @staticmethod
    async def _check_with_ai(text: str) -> dict:
        """Check content with Hugging Face AI"""
        try:
            response = requests.post(
                HF_API_URL,
                headers=hf_headers,
                json={"inputs": text},
                timeout=5
            )
            
            if response.status_code == 200:
                result = response.json()
                if isinstance(result, list) and len(result) > 0:
                    labels = result[0]
                    toxic_score = 0
                    
                    if isinstance(labels, list):
                        for item in labels:
                            if item.get('label') in ['TOXIC', 'SEVERE_TOXIC', 'THREAT', 'IDENTITY_HATE']:
                                toxic_score = max(toxic_score, item.get('score', 0))
                    
                    return {
                        'toxicity_score': toxic_score,
                        'raw_result': result
                    }
            
            print(f"HF API call failed: {response.status_code}")
            return None
            
        except Exception as e:
            print(f"HF API error: {e}")
            return None
    
    @staticmethod
    def get_safety_recommendation(moderation_result: dict) -> str:
        """Get safety recommendation based on moderation result"""
        if not moderation_result["is_high_risk"]:
            return "content_approved"
        
        confidence = moderation_result.get("confidence", 0)
        
        if confidence > 0.8:
            return "immediate_intervention"
        elif confidence > 0.6:
            return "counselor_review"
        else:
            return "flag_for_monitoring"
    
    @staticmethod
    def should_escalate(moderation_result: dict) -> bool:
        """Determine if content should be escalated to crisis team"""
        settings = get_settings()
        if not settings.ESCALATION_ENABLED:
            return False
        
        return (moderation_result["is_high_risk"] and 
                moderation_result.get("confidence", 0) > 0.8)
    
    @staticmethod
    def get_crisis_resources() -> dict:
        """Get crisis intervention resources"""
        return {
            "crisis_hotline": "988",
            "text_line": "Text HOME to 741741",
            "emergency": "911",
            "campus_counseling": "Contact your campus counseling center",
            "message": "You're not alone. Help is available 24/7."
        }