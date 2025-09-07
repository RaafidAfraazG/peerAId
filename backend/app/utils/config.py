import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    # Basic settings
    SECRET_KEY: str = os.getenv("SECRET_KEY", "fallback-secret-key")
    DEBUG: bool = os.getenv("DEBUG", "False").lower() == "true"
    
    # Firebase settings
    FIREBASE_PROJECT_ID: str = os.getenv("FIREBASE_PROJECT_ID", "")
    FIREBASE_TYPE: str = os.getenv("FIREBASE_TYPE", "service_account")
    FIREBASE_PRIVATE_KEY_ID: str = os.getenv("FIREBASE_PRIVATE_KEY_ID", "")
    FIREBASE_PRIVATE_KEY: str = os.getenv("FIREBASE_PRIVATE_KEY", "").replace('\\n', '\n')
    FIREBASE_CLIENT_EMAIL: str = os.getenv("FIREBASE_CLIENT_EMAIL", "")
    FIREBASE_CLIENT_ID: str = os.getenv("FIREBASE_CLIENT_ID", "")
    FIREBASE_AUTH_URI: str = os.getenv("FIREBASE_AUTH_URI", "https://accounts.google.com/o/oauth2/auth")
    FIREBASE_TOKEN_URI: str = os.getenv("FIREBASE_TOKEN_URI", "https://oauth2.googleapis.com/token")
    FIREBASE_CLIENT_CERT_URL: str = os.getenv("FIREBASE_CLIENT_CERT_URL", "")
    
    # Hugging Face AI
    HUGGINGFACE_TOKEN: str = os.getenv("HUGGINGFACE_TOKEN", "")
    
    # API settings
    ALLOWED_ORIGINS: str = os.getenv("ALLOWED_ORIGINS", '["http://localhost:3000"]')
    WS_ORIGIN: str = os.getenv("WS_ORIGIN", "localhost:3000")
    
    # Safety settings
    HIGH_RISK_KEYWORDS: str = os.getenv("HIGH_RISK_KEYWORDS", 
        "suicide,kill myself,end it all,self harm,hurt myself,want to die,no point living")
    EMERGENCY_CONTACT_EMAIL: str = os.getenv("EMERGENCY_CONTACT_EMAIL", "crisis@yourschool.edu")
    ESCALATION_ENABLED: bool = os.getenv("ESCALATION_ENABLED", "true").lower() == "true"
    
    # Performance settings
    MAX_CONTENT_LENGTH: int = int(os.getenv("MAX_CONTENT_LENGTH", "5000"))
    RATE_LIMIT_PER_MINUTE: int = int(os.getenv("RATE_LIMIT_PER_MINUTE", "60"))
    CACHE_TTL_SECONDS: int = int(os.getenv("CACHE_TTL_SECONDS", "300"))
    
    @property
    def firebase_config(self) -> dict:
        return {
            "type": self.FIREBASE_TYPE,
            "project_id": self.FIREBASE_PROJECT_ID,
            "private_key_id": self.FIREBASE_PRIVATE_KEY_ID,
            "private_key": self.FIREBASE_PRIVATE_KEY,
            "client_email": self.FIREBASE_CLIENT_EMAIL,
            "client_id": self.FIREBASE_CLIENT_ID,
            "auth_uri": self.FIREBASE_AUTH_URI,
            "token_uri": self.FIREBASE_TOKEN_URI,
            "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
            "client_x509_cert_url": self.FIREBASE_CLIENT_CERT_URL
        }
    
    @property
    def high_risk_keywords_list(self) -> list:
        return [keyword.strip() for keyword in self.HIGH_RISK_KEYWORDS.split(',')]

def get_settings() -> Settings:
    return Settings()