// Firebase configuration and utilities for PeerAid frontend
// Note: This is a client-side Firebase setup for real-time features

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "demo-api-key",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "peeraid-demo.firebaseapp.com",
  databaseURL: process.env.REACT_APP_FIREBASE_DATABASE_URL || "https://peeraid-demo-default-rtdb.firebaseio.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "peeraid-demo",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "peeraid-demo.appspot.com",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:123456789:web:demo"
};

class FirebaseService {
  constructor() {
    this.app = null;
    this.db = null;
    this.auth = null;
    this.messaging = null;
    this.isInitialized = false;
    this.isDemo = !process.env.REACT_APP_FIREBASE_API_KEY;
    
    // In-memory storage for demo mode
    this.demoData = {
      users: new Map(),
      posts: new Map(),
      chats: new Map(),
      messages: new Map(),
      helpers: new Map()
    };
    
    this.listeners = new Map();
    this.init();
  }

  async init() {
    if (this.isDemo) {
      console.log('🔧 Firebase running in demo mode (in-memory storage)');
      this.isInitialized = true;
      return;
    }

    try {
      // Dynamically import Firebase to reduce bundle size
      const { initializeApp } = await import('firebase/app');
      const { getDatabase } = await import('firebase/database');
      const { getAuth } = await import('firebase/auth');
      
      this.app = initializeApp(firebaseConfig);
      this.db = getDatabase(this.app);
      this.auth = getAuth(this.app);
      
      // Initialize messaging for notifications (optional)
      try {
        const { getMessaging, getToken, onMessage } = await import('firebase/messaging');
        this.messaging = getMessaging(this.app);
        this.setupNotifications();
      } catch (error) {
        console.log('📱 Firebase messaging not available in this environment');
      }
      
      this.isInitialized = true;
      console.log('🔥 Firebase initialized successfully');
    } catch (error) {
      console.error('❌ Firebase initialization failed:', error);
      console.log('🔧 Falling back to demo mode');
      this.isDemo = true;
      this.isInitialized = true;
    }
  }

  // Real-time data subscription methods
  async subscribeToChat(chatId, callback) {
    if (!this.isInitialized) await this.init();
    
    if (this.isDemo) {
      return this.subscribeToChatDemo(chatId, callback);
    }

    try {
      const { ref, onValue, off } = await import('firebase/database');
      const chatRef = ref(this.db, `chats/${chatId}/messages`);
      
      const unsubscribe = onValue(chatRef, (snapshot) => {
        const messages = [];
        snapshot.forEach((childSnapshot) => {
          messages.push({
            id: childSnapshot.key,
            ...childSnapshot.val()
          });
        });
        callback(messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)));
      });

      this.listeners.set(`chat_${chatId}`, { ref: chatRef, unsubscribe });
      return () => this.unsubscribeFromChat(chatId);
    } catch (error) {
      console.error('Failed to subscribe to chat:', error);
      return () => {};
    }
  }

  subscribeToChatDemo(chatId, callback) {
    // Demo mode: simulate real-time updates
    const messages = Array.from(this.demoData.messages.values())
      .filter(msg => msg.chat_id === chatId)
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    
    callback(messages);
    
    // Simulate periodic updates
    const interval = setInterval(() => {
      const updatedMessages = Array.from(this.demoData.messages.values())
        .filter(msg => msg.chat_id === chatId)
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      callback(updatedMessages);
    }, 1000);
    
    return () => clearInterval(interval);
  }

  async unsubscribeFromChat(chatId) {
    const listener = this.listeners.get(`chat_${chatId}`);
    if (listener && !this.isDemo) {
      const { off } = await import('firebase/database');
      off(listener.ref);
    }
    this.listeners.delete(`chat_${chatId}`);
  }

  async subscribeToUserStatus(userId, callback) {
    if (!this.isInitialized) await this.init();
    
    if (this.isDemo) {
      return this.subscribeToUserStatusDemo(userId, callback);
    }

    try {
      const { ref, onValue } = await import('firebase/database');
      const statusRef = ref(this.db, `users/${userId}/status`);
      
      const unsubscribe = onValue(statusRef, (snapshot) => {
        callback(snapshot.val() || { online: false, lastSeen: new Date().toISOString() });
      });

      this.listeners.set(`user_status_${userId}`, { ref: statusRef, unsubscribe });
      return () => this.unsubscribeFromUserStatus(userId);
    } catch (error) {
      console.error('Failed to subscribe to user status:', error);
      return () => {};
    }
  }

  subscribeToUserStatusDemo(userId, callback) {
    // Demo mode: simulate online status
    callback({ online: true, lastSeen: new Date().toISOString() });
    return () => {};
  }

  async unsubscribeFromUserStatus(userId) {
    const listener = this.listeners.get(`user_status_${userId}`);
    if (listener && !this.isDemo) {
      const { off } = await import('firebase/database');
      off(listener.ref);
    }
    this.listeners.delete(`user_status_${userId}`);
  }

  // Data manipulation methods
  async saveMessage(chatId, message) {
    if (!this.isInitialized) await this.init();
    
    if (this.isDemo) {
      return this.saveMessageDemo(chatId, message);
    }

    try {
      const { ref, push } = await import('firebase/database');
      const messagesRef = ref(this.db, `chats/${chatId}/messages`);
      const messageData = {
        ...message,
        timestamp: new Date().toISOString()
      };
      
      await push(messagesRef, messageData);
      return { success: true };
    } catch (error) {
      console.error('Failed to save message:', error);
      return { success: false, error: error.message };
    }
  }

  saveMessageDemo(chatId, message) {
    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const messageData = {
      id: messageId,
      chat_id: chatId,
      ...message,
      timestamp: new Date().toISOString()
    };
    
    this.demoData.messages.set(messageId, messageData);
    return { success: true, id: messageId };
  }

  async updateUserStatus(userId, status) {
    if (!this.isInitialized) await this.init();
    
    if (this.isDemo) {
      return this.updateUserStatusDemo(userId, status);
    }

    try {
      const { ref, set } = await import('firebase/database');
      const statusRef = ref(this.db, `users/${userId}/status`);
      await set(statusRef, {
        ...status,
        lastSeen: new Date().toISOString()
      });
      return { success: true };
    } catch (error) {
      console.error('Failed to update user status:', error);
      return { success: false, error: error.message };
    }
  }

  updateUserStatusDemo(userId, status) {
    // Demo mode: just log the status update
    console.log(`User ${userId} status:`, status);
    return { success: true };
  }

  // Push notifications setup
  async setupNotifications() {
    if (!this.messaging || !('Notification' in window)) {
      console.log('📱 Push notifications not supported');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        const { getToken, onMessage } = await import('firebase/messaging');
        
        // Get registration token
        const token = await getToken(this.messaging, {
          vapidKey: process.env.REACT_APP_FIREBASE_VAPID_KEY
        });
        
        if (token) {
          console.log('🔔 Push notification token:', token);
          // Send token to backend for user association
        }

        // Handle foreground messages
        onMessage(this.messaging, (payload) => {
          console.log('📬 Foreground message:', payload);
          this.showNotification(payload.notification);
        });
      }
    } catch (error) {
      console.error('Failed to setup notifications:', error);
    }
  }

  showNotification(notification) {
    if ('serviceWorker' in navigator && 'Notification' in window) {
      navigator.serviceWorker.ready.then(registration => {
        registration.showNotification(notification.title, {
          body: notification.body,
          icon: '/logo192.png',
          badge: '/logo192.png',
          vibrate: [200, 100, 200],
          actions: [
            {
              action: 'open',
              title: 'Open Chat'
            },
            {
              action: 'close',
              title: 'Dismiss'
            }
          ]
        });
      });
    }
  }

  // Connection status monitoring
  async monitorConnection(callback) {
    if (!this.isInitialized) await this.init();
    
    if (this.isDemo) {
      callback(true); // Always connected in demo mode
      return () => {};
    }

    try {
      const { ref, onValue } = await import('firebase/database');
      const connectedRef = ref(this.db, '.info/connected');
      
      const unsubscribe = onValue(connectedRef, (snapshot) => {
        callback(snapshot.val() === true);
      });

      return unsubscribe;
    } catch (error) {
      console.error('Failed to monitor connection:', error);
      callback(false);
      return () => {};
    }
  }

  // Cleanup method
  cleanup() {
    // Unsubscribe from all listeners
    this.listeners.forEach(async (listener, key) => {
      if (!this.isDemo && listener.unsubscribe) {
        listener.unsubscribe();
      }
    });
    this.listeners.clear();
    
    // Clear demo data
    if (this.isDemo) {
      Object.keys(this.demoData).forEach(key => {
        this.demoData[key].clear();
      });
    }
  }

  // Utility methods
  isConnected() {
    return this.isInitialized;
  }

  isDemoMode() {
    return this.isDemo;
  }

  getConfig() {
    return {
      isDemo: this.isDemo,
      projectId: firebaseConfig.projectId,
      initialized: this.isInitialized
    };
  }
}

// Export singleton instance
const firebaseService = new FirebaseService();

export default firebaseService;