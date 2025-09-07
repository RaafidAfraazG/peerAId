import React, { useState, useEffect, useRef } from 'react';
import socketService from '../../services/socket';
import MessageInput from './MessageInput';

const ChatRoom = ({ chatId, userId, onEndChat }) => {
  const [messages, setMessages] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [showCrisisResources, setShowCrisisResources] = useState(false);
  const [crisisResources, setCrisisResources] = useState(null);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    if (!chatId) return;

    // Set up socket listeners
    socketService.on('connected', handleConnected);
    socketService.on('message', handleMessage);
    socketService.on('system_message', handleSystemMessage);
    socketService.on('error', handleError);
    socketService.on('disconnected', handleDisconnected);

    // Connect to chat
    socketService.connect(chatId);

    // Cleanup on unmount
    return () => {
      socketService.disconnect();
    };
  }, [chatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleConnected = (data) => {
    console.log('Connected to chat:', data.chatId);
    setConnectionStatus('connected');
  };

  const handleMessage = (message) => {
    setMessages(prev => [...prev, message]);
    
    // Handle high-risk content alerts
    if (message.alert && message.alert.resources_sent) {
      setShowCrisisResources(true);
    }
  };

  const handleSystemMessage = (message) => {
    setMessages(prev => [...prev, { ...message, type: 'system' }]);
    
    if (message.crisis_resources) {
      setCrisisResources(message.crisis_resources);
      setShowCrisisResources(true);
    }
  };

  const handleError = (error) => {
    console.error('Chat error:', error);
    setConnectionStatus('error');
  };

  const handleDisconnected = (data) => {
    console.log('Disconnected from chat:', data);
    setConnectionStatus('disconnected');
  };

  const sendMessage = (content) => {
    if (connectionStatus !== 'connected') {
      alert('Not connected to chat. Please wait or refresh the page.');
      return false;
    }

    try {
      return socketService.sendMessage(content, userId);
    } catch (error) {
      console.error('Failed to send message:', error);
      return false;
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'text-green-600';
      case 'connecting': return 'text-yellow-600';
      case 'error': return 'text-red-600';
      case 'disconnected': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Connected';
      case 'connecting': return 'Connecting...';
      case 'error': return 'Connection Error';
      case 'disconnected': return 'Disconnected';
      default: return 'Unknown';
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg flex flex-col h-96">
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-200 flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Anonymous Support Chat</h3>
          <div className="flex items-center space-x-2 text-sm">
            <span className={`font-medium ${getConnectionStatusColor()}`}>
              {getConnectionStatusText()}
            </span>
            {connectionStatus === 'connected' && (
              <span className="text-gray-500">• End-to-end anonymous</span>
            )}
          </div>
        </div>
        
        <div className="flex space-x-2">
          {crisisResources && (
            <button
              onClick={() => setShowCrisisResources(!showCrisisResources)}
              className="bg-red-100 text-red-700 px-3 py-1 rounded text-sm font-medium hover:bg-red-200"
            >
              Crisis Help
            </button>
          )}
          <button
            onClick={onEndChat}
            className="bg-gray-100 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-200"
          >
            End Chat
          </button>
        </div>
      </div>

      {/* Crisis Resources Banner */}
      {showCrisisResources && crisisResources && (
        <div className="p-3 bg-red-50 border-b border-red-200">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h4 className="font-semibold text-red-800 mb-2">Immediate Help Available:</h4>
              <div className="text-sm text-red-700 space-y-1">
                <div>Crisis Hotline: <strong>{crisisResources.crisis_hotline}</strong></div>
                <div>Text Support: <strong>{crisisResources.text_line}</strong></div>
                <div>Emergency: <strong>{crisisResources.emergency}</strong></div>
              </div>
            </div>
            <button
              onClick={() => setShowCrisisResources(false)}
              className="text-red-600 hover:text-red-800 ml-2"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Messages Container */}
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-3"
        style={{ maxHeight: 'calc(100% - 120px)' }}
      >
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <div className="mb-4">Chat started. Begin your anonymous conversation.</div>
            <div className="text-sm">
              <div>• Your identity is completely protected</div>
              <div>• Share what feels comfortable</div>
              <div>• You can end this chat anytime</div>
            </div>
          </div>
        ) : (
          messages.map((message, index) => (
            <MessageBubble
              key={message.id || index}
              message={message}
              isOwnMessage={message.sender_id === userId}
              formatTime={formatTime}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="border-t border-gray-200">
        <MessageInput
          onSendMessage={sendMessage}
          disabled={connectionStatus !== 'connected'}
          placeholder={
            connectionStatus === 'connected'
              ? "Type your message..."
              : "Connecting to chat..."
          }
        />
      </div>
    </div>
  );
};

const MessageBubble = ({ message, isOwnMessage, formatTime }) => {
  if (message.type === 'system') {
    return (
      <div className="text-center">
        <div className="bg-blue-50 text-blue-800 px-3 py-2 rounded-lg text-sm inline-block">
          {message.content}
        </div>
        {message.is_crisis_intervention && (
          <div className="text-red-600 text-xs mt-1">
            Crisis support resources have been shared
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
          isOwnMessage
            ? 'bg-blue-600 text-white'
            : message.is_high_risk
            ? 'bg-red-100 text-red-800 border border-red-300'
            : 'bg-gray-100 text-gray-800'
        }`}
      >
        <div className="break-words">{message.content}</div>
        
        {message.alert && (
          <div className="mt-2 text-xs opacity-75 font-medium">
            ⚠️ {message.alert.message}
          </div>
        )}
        
        <div className={`text-xs mt-1 ${
          isOwnMessage ? 'text-blue-100' : 'text-gray-500'
        }`}>
          {formatTime(message.timestamp)}
          {message.is_high_risk && (
            <span className="ml-2">• Flagged for review</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatRoom;