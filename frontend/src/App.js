import React, { useState, useEffect } from 'react';
import './App.css';

// Import components
import Login from './components/Auth/Login';
import HelperQuiz from './components/Helper/HelperQuiz';
import PostForm from './components/Home/PostForm';
import PostList from './components/Home/PostList';
import ChatRoom from './components/Chat/ChatRoom';

// Import services
import apiService from './services/api';

function App() {
  const [user, setUser] = useState(null);
  const [isHelper, setIsHelper] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [posts, setPosts] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [isRegistering, setIsRegistering] = useState(true);
  const [systemStatus, setSystemStatus] = useState(null);

  useEffect(() => {
    checkSystemHealth();
  }, []);

  useEffect(() => {
    if (isHelper) {
      loadPosts();
    }
  }, [isHelper]);

  const checkSystemHealth = async () => {
    try {
      const health = await apiService.getHealth();
      setSystemStatus(health);
    } catch (error) {
      console.error('System health check failed:', error);
    }
  };

  const loadPosts = async () => {
    try {
      const result = await apiService.getPosts();
      setPosts(result.posts || []);
    } catch (error) {
      console.error('Failed to load posts:', error);
    }
  };

  const handleLogin = (userId, anonymousId) => {
    setUser({ id: userId, anonymousId });
    
    // Check if user is already a helper
    checkHelperStatus(userId);
  };

  const checkHelperStatus = async (userId) => {
    try {
      const helperStatus = await apiService.verifyHelper(userId);
      setIsHelper(helperStatus.is_helper);
    } catch (error) {
      console.error('Failed to check helper status:', error);
    }
  };

  const handleQuizComplete = (result) => {
    if (result.qualified) {
      setIsHelper(true);
      setShowQuiz(false);
      alert(result.message);
      loadPosts(); // Load posts for new helper
    } else {
      alert(`${result.message}\n\nScore: ${result.score}%\nYou can retake the quiz after 24 hours.`);
      setShowQuiz(false);
    }
  };

  const handleStartChat = async (postId, helperId, studentId) => {
    try {
      const result = await apiService.startChat(postId, helperId, studentId);
      if (result.success) {
        setCurrentChatId(result.chat_id);
      } else {
        alert('Failed to start chat: ' + (result.message || 'Unknown error'));
      }
    } catch (error) {
      alert('Failed to start chat: ' + error.message);
    }
  };

  const handleEndChat = async () => {
    if (currentChatId) {
      try {
        await apiService.endChat(currentChatId, user.id);
      } catch (error) {
        console.error('Failed to end chat:', error);
      }
    }
    setCurrentChatId(null);
  };

  const handlePostCreated = (result) => {
    if (result.flagged) {
      // Show crisis resources for flagged posts
      const resources = document.createElement('div');
      resources.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
      resources.innerHTML = `
        <div class="bg-white p-6 rounded-lg max-w-md mx-4">
          <h3 class="text-lg font-bold text-red-600 mb-3">Immediate Support Available</h3>
          <p class="text-gray-700 mb-4">Your message indicates you may need immediate help. Please consider these resources:</p>
          <div class="space-y-2 text-sm">
            <div><strong>Crisis Hotline:</strong> 988</div>
            <div><strong>Crisis Text Line:</strong> Text HOME to 741741</div>
            <div><strong>Emergency:</strong> 911</div>
          </div>
          <button onclick="this.parentElement.parentElement.remove()" class="mt-4 w-full bg-blue-600 text-white py-2 rounded">
            I understand
          </button>
        </div>
      `;
      document.body.appendChild(resources);
      
      setTimeout(() => {
        if (resources.parentNode) {
          resources.remove();
        }
      }, 10000); // Auto-remove after 10 seconds
    } else {
      // Refresh posts if not flagged
      if (isHelper) {
        loadPosts();
      }
    }
  };

  // Show login if no user
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-blue-600 mb-2">PeerAid</h1>
            <p className="text-gray-600 mb-4">Anonymous Student Guidance Platform</p>
            {systemStatus && (
              <div className="text-sm text-gray-500">
                System Status: Firebase {systemStatus.services.firebase ? '✅' : '❌'} | 
                AI Moderation {systemStatus.services.ai_moderation ? '✅' : '❌'}
              </div>
            )}
          </div>
          <Login 
            onLogin={handleLogin} 
            isRegistering={isRegistering}
            setIsRegistering={setIsRegistering}
          />
        </div>
      </div>
    );
  }

  // Show quiz if requested
  if (showQuiz) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto px-4 py-8">
          <HelperQuiz userId={user.id} onComplete={handleQuizComplete} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-600 mb-2">PeerAid</h1>
          <p className="text-gray-600">Welcome, {user.anonymousId}</p>
          
          <div className="mt-4 flex justify-center items-center space-x-4">
            {!isHelper && (
              <button
                onClick={() => setShowQuiz(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Become a Helper
              </button>
            )}
            
            {isHelper && (
              <div className="flex items-center space-x-2">
                <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                  ✓ Verified Helper
                </span>
                <button
                  onClick={loadPosts}
                  className="text-green-600 hover:text-green-800 text-sm"
                >
                  🔄 Refresh Posts
                </button>
              </div>
            )}
            
            <button
              onClick={() => setUser(null)}
              className="text-gray-600 hover:text-gray-800 text-sm"
            >
              Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Post Form or Helper Dashboard */}
          <div>
            {!isHelper ? (
              <PostForm 
                anonymousId={user.anonymousId} 
                onPostCreated={handlePostCreated}
              />
            ) : (
              <PostList 
                posts={posts}
                userId={user.id}
                isHelper={true}
                onStartChat={handleStartChat}
              />
            )}
          </div>

          {/* Right Column - Chat or Info */}
          <div>
            {currentChatId ? (
              <ChatRoom 
                chatId={currentChatId}
                userId={user.id}
                onEndChat={handleEndChat}
              />
            ) : (
              <InfoPanel isHelper={isHelper} systemStatus={systemStatus} />
            )}
          </div>
        </div>

        {/* Demo Instructions */}
        <DemoInstructions />
      </div>
    </div>
  );
}

const InfoPanel = ({ isHelper, systemStatus }) => (
  <div className="bg-white p-6 rounded-lg shadow-lg">
    <h3 className="text-xl font-bold mb-4">
      {isHelper ? "Helper Dashboard" : "How PeerAid Works"}
    </h3>
    
    {isHelper ? (
      <div className="space-y-4">
        <p className="text-gray-600">
          Click "Help This Student" on any post to start a private, anonymous chat session.
        </p>
        
        <div className="bg-green-50 p-3 rounded-lg">
          <h4 className="font-semibold text-green-800 mb-2">Helper Guidelines:</h4>
          <ul className="text-green-700 text-sm space-y-1">
            <li>• Listen actively without judgment</li>
            <li>• Maintain complete confidentiality</li>
            <li>• Escalate crisis situations immediately</li>
            <li>• Take care of your own mental health</li>
          </ul>
        </div>
        
        <div className="bg-red-50 p-3 rounded-lg">
          <h4 className="font-semibold text-red-800 mb-2">Crisis Signs:</h4>
          <ul className="text-red-700 text-sm space-y-1">
            <li>• Mentions of suicide or self-harm</li>
            <li>• Detailed plans for harming self/others</li>
            <li>• Extreme hopelessness or despair</li>
            <li>• Immediate danger indicators</li>
          </ul>
        </div>
      </div>
    ) : (
      <div className="space-y-4">
        <p className="text-gray-600">
          Share your struggles anonymously and get support from verified student helpers.
        </p>
        
        <div className="space-y-2">
          <div className="flex items-center text-gray-700">
            <span className="mr-2">🔒</span>
            <span>Complete anonymity - your identity is never revealed</span>
          </div>
          <div className="flex items-center text-gray-700">
            <span className="mr-2">🤖</span>
            <span>AI safety monitoring for your protection</span>
          </div>
          <div className="flex items-center text-gray-700">
            <span className="mr-2">👥</span>
            <span>Peer support from verified student helpers</span>
          </div>
          <div className="flex items-center text-gray-700">
            <span className="mr-2">⚡</span>
            <span>Instant crisis intervention when needed</span>
          </div>
        </div>
      </div>
    )}
    
    {systemStatus && (
      <div className="mt-4 pt-4 border-t border-gray-200">
        <h4 className="font-medium text-gray-800 mb-2">System Status</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <div>Firebase: {systemStatus.services.firebase ? '✅ Connected' : '📱 In-memory'}</div>
          <div>AI Safety: {systemStatus.services.ai_moderation ? '🧠 Enhanced' : '🔍 Keywords'}</div>
          <div>WebSockets: ✅ Ready</div>
        </div>
      </div>
    )}
  </div>
);

const DemoInstructions = () => (
  <div className="mt-8 bg-blue-50 p-4 rounded-lg">
    <h4 className="font-bold text-blue-800 mb-2">🎯 Demo Instructions:</h4>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-blue-700 text-sm">
      <ul className="space-y-1">
        <li>1. Take the helper quiz to get verified (need 70%+ score)</li>
        <li>2. Create anonymous posts to test the system</li>
        <li>3. Use crisis keywords to test AI moderation</li>
      </ul>
      <ul className="space-y-1">
        <li>4. Start chats between helpers and students</li>
        <li>5. Watch for safety alerts on risky content</li>
        <li>6. Test WebSocket real-time messaging</li>
      </ul>
    </div>
    <div className="mt-3 text-blue-600 text-xs">
      <strong>Crisis Keywords to Test:</strong> "suicide", "hurt myself", "want to die", "self harm", "end it all"
    </div>
  </div>
);

export default App;