// WebSocket service for real-time chat communication in PeerAid

class SocketService {
  constructor() {
    this.ws = null;
    this.chatId = null;
    this.userId = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectInterval = 1000; // Start with 1 second
    this.listeners = new Map();
    this.messageQueue = [];
    this.heartbeatInterval = null;
    this.connectionTimeout = null;
    
    // WebSocket URL from environment or fallback
    this.wsUrl = process.env.REACT_APP_WS_URL || 'ws://localhost:8000';
    
    console.log('🔌 Socket service initialized');
  }

  // Connect to a specific chat room
  connect(chatId, userId) {
    if (this.ws && this.isConnected && this.chatId === chatId) {
      console.log('📡 Already connected to chat:', chatId);
      return Promise.resolve();
    }

    // Close existing connection if any
    this.disconnect();

    this.chatId = chatId;
    this.userId = userId;

    return new Promise((resolve, reject) => {
      try {
        const wsUrl = `${this.wsUrl}/chat/ws/${chatId}?user_id=${userId}`;
        console.log('🔌 Connecting to:', wsUrl);
        
        this.ws = new WebSocket(wsUrl);
        
        // Connection timeout
        this.connectionTimeout = setTimeout(() => {
          if (!this.isConnected) {
            this.ws.close();
            reject(new Error('Connection timeout'));
          }
        }, 10000); // 10 seconds timeout

        this.ws.onopen = (event) => {
          console.log('✅ WebSocket connected to chat:', chatId);
          this.isConnected = true;
          this.reconnectAttempts = 0;
          this.reconnectInterval = 1000;
          
          clearTimeout(this.connectionTimeout);
          
          // Send queued messages
          this.sendQueuedMessages();
          
          // Start heartbeat
          this.startHeartbeat();
          
          // Emit connection event
          this.emit('connected', { chatId, userId });
          
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            this.handleMessage(data);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        this.ws.onclose = (event) => {
          console.log('🔌 WebSocket closed:', event.code, event.reason);
          this.isConnected = false;
          this.stopHeartbeat();
          clearTimeout(this.connectionTimeout);
          
          // Emit disconnection event
          this.emit('disconnected', { code: event.code, reason: event.reason });
          
          // Attempt reconnection if not intentional close
          if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.attemptReconnect();
          }
        };

        this.ws.onerror = (error) => {
          console.error('❌ WebSocket error:', error);
          this.emit('error', error);
          
          if (!this.isConnected) {
            clearTimeout(this.connectionTimeout);
            reject(error);
          }
        };

      } catch (error) {
        console.error('Failed to create WebSocket connection:', error);
        reject(error);
      }
    });
  }

  // Handle incoming messages
  handleMessage(data) {
    console.log('📨 Received:', data);

    switch (data.type) {
      case 'message':
        this.emit('message', data.payload);
        break;
        
      case 'user_joined':
        this.emit('user_joined', data.payload);
        break;
        
      case 'user_left':
        this.emit('user_left', data.payload);
        break;
        
      case 'typing':
        this.emit('typing', data.payload);
        break;
        
      case 'chat_ended':
        this.emit('chat_ended', data.payload);
        break;
        
      case 'moderation_alert':
        this.emit('moderation_alert', data.payload);
        break;
        
      case 'crisis_alert':
        this.emit('crisis_alert', data.payload);
        break;
        
      case 'pong':
        // Heartbeat response
        console.log('💗 Heartbeat acknowledged');
        break;
        
      case 'error':
        console.error('Server error:', data.payload);
        this.emit('error', data.payload);
        break;
        
      default:
        console.log('🤷 Unknown message type:', data.type);
        this.emit('unknown', data);
    }
  }

  // Send a message
  sendMessage(content, messageType = 'text') {
    const message = {
      type: 'message',
      payload: {
        content,
        message_type: messageType,
        sender_id: this.userId,
        chat_id: this.chatId,
        timestamp: new Date().toISOString()
      }
    };

    this.send(message);
  }

  // Send typing indicator
  sendTyping(isTyping = true) {
    const typingData = {
      type: 'typing',
      payload: {
        user_id: this.userId,
        chat_id: this.chatId,
        is_typing: isTyping,
        timestamp: new Date().toISOString()
      }
    };

    this.send(typingData);
  }

  // Send any data through WebSocket
  send(data) {
    if (this.isConnected && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(data));
        console.log('📤 Sent:', data);
      } catch (error) {
        console.error('Failed to send message:', error);
        this.queueMessage(data);
      }
    } else {
      console.log('📦 Queueing message (not connected):', data);
      this.queueMessage(data);
    }
  }

  // Queue message for later sending
  queueMessage(data) {
    this.messageQueue.push({
      data,
      timestamp: Date.now()
    });
    
    // Limit queue size
    if (this.messageQueue.length > 100) {
      this.messageQueue = this.messageQueue.slice(-50); // Keep last 50
    }
  }

  // Send all queued messages
  sendQueuedMessages() {
    if (this.messageQueue.length === 0) return;
    
    console.log(`📬 Sending ${this.messageQueue.length} queued messages`);
    
    const currentTime = Date.now();
    const validMessages = this.messageQueue.filter(
      item => currentTime - item.timestamp < 30000 // Only send messages less than 30 seconds old
    );
    
    validMessages.forEach(item => {
      this.send(item.data);
    });
    
    this.messageQueue = [];
  }

  // Attempt reconnection
  attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('❌ Max reconnection attempts reached');
      this.emit('max_reconnect_attempts_reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = Math.min(this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1), 30000);
    
    console.log(`🔄 Attempting reconnection ${this.reconnectAttempts}/${this.maxReconnectAttempts} in ${delay}ms`);
    this.emit('reconnecting', { attempt: this.reconnectAttempts, delay });

    setTimeout(() => {
      if (this.chatId && this.userId) {
        this.connect(this.chatId, this.userId).catch(error => {
          console.error('Reconnection failed:', error);
        });
      }
    }, delay);
  }

  // Start heartbeat to keep connection alive
  startHeartbeat() {
    this.stopHeartbeat(); // Clear any existing heartbeat
    
    this.heartbeatInterval = setInterval(() => {
      if (this.isConnected) {
        this.send({ type: 'ping', timestamp: new Date().toISOString() });
      }
    }, 30000); // Send ping every 30 seconds
  }

  // Stop heartbeat
  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  // Disconnect from WebSocket
  disconnect() {
    console.log('🔌 Disconnecting WebSocket');
    
    this.stopHeartbeat();
    clearTimeout(this.connectionTimeout);
    
    if (this.ws) {
      this.isConnected = false;
      this.ws.close(1000, 'Client initiated disconnect');
      this.ws = null;
    }
    
    this.chatId = null;
    this.userId = null;
    this.messageQueue = [];
    this.reconnectAttempts = 0;
  }

  // Event listener management
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
    
    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }

  // Remove event listener
  off(event, callback) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  // Emit event to all listeners
  emit(event, data) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event callback for ${event}:`, error);
        }
      });
    }
  }

  // Get connection status
  getStatus() {
    return {
      connected: this.isConnected,
      chatId: this.chatId,
      userId: this.userId,
      reconnectAttempts: this.reconnectAttempts,
      queuedMessages: this.messageQueue.length,
      wsState: this.ws ? this.ws.readyState : WebSocket.CLOSED
    };
  }

  // Check if connected to specific chat
  isConnectedToChat(chatId) {
    return this.isConnected && this.chatId === chatId;
  }

  // Clear all event listeners
  removeAllListeners() {
    this.listeners.clear();
  }

  // Utility method to get WebSocket state as string
  getReadyStateString() {
    if (!this.ws) return 'CLOSED';
    
    switch (this.ws.readyState) {
      case WebSocket.CONNECTING: return 'CONNECTING';
      case WebSocket.OPEN: return 'OPEN';
      case WebSocket.CLOSING: return 'CLOSING';
      case WebSocket.CLOSED: return 'CLOSED';
      default: return 'UNKNOWN';
    }
  }
}

// Typing indicator manager
export class TypingManager {
  constructor(socketService) {
    this.socket = socketService;
    this.typingTimeout = null;
    this.isTyping = false;
    this.typingUsers = new Set();
    
    // Listen for typing events
    this.socket.on('typing', (data) => {
      this.handleTypingEvent(data);
    });
  }

  // Start typing (debounced)
  startTyping() {
    if (!this.isTyping) {
      this.isTyping = true;
      this.socket.sendTyping(true);
    }

    // Clear previous timeout
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
    }

    // Stop typing after 3 seconds of inactivity
    this.typingTimeout = setTimeout(() => {
      this.stopTyping();
    }, 3000);
  }

  // Stop typing
  stopTyping() {
    if (this.isTyping) {
      this.isTyping = false;
      this.socket.sendTyping(false);
    }

    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
      this.typingTimeout = null;
    }
  }

  // Handle incoming typing events
  handleTypingEvent(data) {
    const { user_id, is_typing } = data;
    
    if (user_id === this.socket.userId) {
      return; // Ignore own typing events
    }

    if (is_typing) {
      this.typingUsers.add(user_id);
    } else {
      this.typingUsers.delete(user_id);
    }

    // Emit typing update
    this.socket.emit('typing_users_changed', Array.from(this.typingUsers));
  }

  // Get list of typing users
  getTypingUsers() {
    return Array.from(this.typingUsers);
  }

  // Check if anyone is typing
  isAnyoneTyping() {
    return this.typingUsers.size > 0;
  }

  // Cleanup
  destroy() {
    this.stopTyping();
    this.typingUsers.clear();
  }
}

// Connection manager for handling multiple socket connections
export class ConnectionManager {
  constructor() {
    this.connections = new Map();
    this.defaultSocket = null;
  }

  // Create or get socket connection for a chat
  getSocket(chatId, userId) {
    const key = `${chatId}_${userId}`;
    
    if (!this.connections.has(key)) {
      const socket = new SocketService();
      const typingManager = new TypingManager(socket);
      
      this.connections.set(key, {
        socket,
        typingManager,
        chatId,
        userId
      });
    }

    return this.connections.get(key);
  }

  // Connect to a chat
  async connect(chatId, userId) {
    const connection = this.getSocket(chatId, userId);
    await connection.socket.connect(chatId, userId);
    this.defaultSocket = connection.socket;
    return connection;
  }

  // Disconnect from a chat
  disconnect(chatId, userId) {
    const key = `${chatId}_${userId}`;
    const connection = this.connections.get(key);
    
    if (connection) {
      connection.socket.disconnect();
      connection.typingManager.destroy();
      this.connections.delete(key);
      
      if (this.defaultSocket === connection.socket) {
        this.defaultSocket = null;
      }
    }
  }

  // Disconnect all connections
  disconnectAll() {
    this.connections.forEach((connection, key) => {
      connection.socket.disconnect();
      connection.typingManager.destroy();
    });
    this.connections.clear();
    this.defaultSocket = null;
  }

  // Get connection status for all chats
  getAllStatuses() {
    const statuses = {};
    this.connections.forEach((connection, key) => {
      statuses[key] = connection.socket.getStatus();
    });
    return statuses;
  }
}

// Export singleton instances
export const socketService = new SocketService();
export const connectionManager = new ConnectionManager();

// Export the main socket service as default
export default socketService;