import firebase_admin
from firebase_admin import credentials, firestore
from app.utils.config import get_settings

# Global variables
db = None
firebase_enabled = False

def initialize_firebase():
    """Initialize Firebase Admin SDK"""
    global db, firebase_enabled
    
    try:
        settings = get_settings()
        firebase_config = settings.firebase_config
        
        # Check if we have required credentials
        if (firebase_config["project_id"] and 
            firebase_config["private_key"] and 
            firebase_config["client_email"]):
            
            # Initialize only if not already done
            if not firebase_admin._apps:
                cred = credentials.Certificate(firebase_config)
                firebase_admin.initialize_app(cred)
            
            db = firestore.client()
            firebase_enabled = True
            print("✅ Firebase connected successfully")
            return True
            
        else:
            print("⚠️ Firebase credentials incomplete")
            firebase_enabled = False
            return False
            
    except Exception as e:
        print(f"⚠️ Firebase initialization failed: {e}")
        firebase_enabled = False
        return False

def get_db():
    """Get Firebase database instance"""
    return db if firebase_enabled else None

def is_firebase_enabled():
    """Check if Firebase is enabled"""
    return firebase_enabled

# Memory storage fallback
memory_storage = {
    "users": {},
    "posts": [],
    "chats": {},
    "helpers": {},
    "alerts": []
}

class DatabaseService:
    @staticmethod
    async def save_user(user_data: dict):
        """Save user data to database"""
        if firebase_enabled and db:
            try:
                db.collection('users').document(user_data['id']).set(user_data)
                return True
            except Exception as e:
                print(f"Firebase user save failed: {e}")
                memory_storage["users"][user_data['id']] = user_data
                return False
        else:
            memory_storage["users"][user_data['id']] = user_data
            return True
    
    @staticmethod
    async def get_user(user_id: str):
        """Get user by ID"""
        if firebase_enabled and db:
            try:
                doc = db.collection('users').document(user_id).get()
                return doc.to_dict() if doc.exists else None
            except:
                return memory_storage["users"].get(user_id)
        else:
            return memory_storage["users"].get(user_id)
    
    @staticmethod
    async def save_post(post_data: dict):
        """Save post to database"""
        if firebase_enabled and db:
            try:
                db.collection('posts').document(post_data['id']).set(post_data)
                return True
            except Exception as e:
                print(f"Firebase post save failed: {e}")
                memory_storage["posts"].append(post_data)
                return False
        else:
            memory_storage["posts"].append(post_data)
            return True
    
    @staticmethod
    async def get_posts(limit: int = 50):
        """Get active posts"""
        if firebase_enabled and db:
            try:
                posts_ref = db.collection('posts').where('status', '==', 'active').limit(limit)
                docs = posts_ref.stream()
                return [doc.to_dict() for doc in docs if doc.to_dict()]
            except Exception as e:
                print(f"Firebase get posts failed: {e}")
                return [p for p in memory_storage["posts"] if p.get("status") == "active"]
        else:
            return [p for p in memory_storage["posts"] if p.get("status") == "active"]
    
    @staticmethod
    async def save_helper(helper_data: dict):
        """Save helper verification data"""
        if firebase_enabled and db:
            try:
                db.collection('helpers').document(helper_data['user_id']).set(helper_data)
                # Update user record
                db.collection('users').document(helper_data['user_id']).update({
                    "is_helper": helper_data['status'] == 'active'
                })
                return True
            except Exception as e:
                print(f"Firebase helper save failed: {e}")
                memory_storage["helpers"][helper_data['user_id']] = helper_data
                return False
        else:
            memory_storage["helpers"][helper_data['user_id']] = helper_data
            # Update user in memory
            if helper_data['user_id'] in memory_storage["users"]:
                memory_storage["users"][helper_data['user_id']]["is_helper"] = helper_data['status'] == 'active'
            return True
    
    @staticmethod
    async def get_helper(user_id: str):
        """Get helper status"""
        if firebase_enabled and db:
            try:
                doc = db.collection('helpers').document(user_id).get()
                return doc.to_dict() if doc.exists else {}
            except:
                return memory_storage["helpers"].get(user_id, {})
        else:
            return memory_storage["helpers"].get(user_id, {})
    
    @staticmethod
    async def save_chat(chat_data: dict):
        """Save chat session"""
        if firebase_enabled and db:
            try:
                db.collection('chats').document(chat_data['id']).set(chat_data)
                return True
            except:
                memory_storage["chats"][chat_data['id']] = chat_data
                return False
        else:
            memory_storage["chats"][chat_data['id']] = chat_data
            return True
    
    @staticmethod
    async def update_chat_messages(chat_id: str, message: dict):
        """Add message to chat"""
        if firebase_enabled and db:
            try:
                from datetime import datetime
                chat_ref = db.collection('chats').document(chat_id)
                chat_ref.update({
                    "messages": firestore.ArrayUnion([message]),
                    "last_activity": datetime.now().isoformat()
                })
                return True
            except Exception as e:
                print(f"Chat update failed: {e}")
                if chat_id in memory_storage["chats"]:
                    memory_storage["chats"][chat_id]["messages"].append(message)
                return False
        else:
            if chat_id in memory_storage["chats"]:
                memory_storage["chats"][chat_id]["messages"].append(message)
            return True
    
    @staticmethod
    async def save_alert(alert_data: dict):
        """Save safety alert"""
        if firebase_enabled and db:
            try:
                db.collection('alerts').add(alert_data)
                return True
            except:
                memory_storage["alerts"].append(alert_data)
                return False
        else:
            memory_storage["alerts"].append(alert_data)
            return True
    
    @staticmethod
    async def get_stats():
        """Get platform statistics"""
        if firebase_enabled and db:
            try:
                return {
                    "total_users": len(list(db.collection('users').stream())),
                    "verified_helpers": len(list(db.collection('helpers').where('status', '==', 'active').stream())),
                    "total_posts": len(list(db.collection('posts').stream())),
                    "active_chats": len(list(db.collection('chats').where('status', '==', 'active').stream())),
                    "safety_alerts": len(list(db.collection('posts').where('is_high_risk', '==', True).stream()))
                }
            except Exception as e:
                print(f"Firebase stats failed: {e}")
        
        # Fallback to memory stats
        return {
            "total_users": len(memory_storage["users"]),
            "verified_helpers": len([h for h in memory_storage["helpers"].values() if h.get("status") == "active"]),
            "total_posts": len(memory_storage["posts"]),
            "active_chats": len([c for c in memory_storage["chats"].values() if c.get("status") == "active"]),
            "safety_alerts": len([p for p in memory_storage["posts"] if p.get("is_high_risk", False)])
        }