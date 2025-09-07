const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

class APIService {
  // Authentication
  async register(email, password) {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return this.handleResponse(response);
  }

  async login(email, password) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return this.handleResponse(response);
  }

  async getUserProfile(userId) {
    const response = await fetch(`${API_URL}/auth/profile/${userId}`);
    return this.handleResponse(response);
  }

  // Posts
  async createPost(postData) {
    const response = await fetch(`${API_URL}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(postData)
    });
    return this.handleResponse(response);
  }

  async getPosts(limit = 20, category = null) {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit);
    if (category && category !== 'all') params.append('category', category);
    
    const response = await fetch(`${API_URL}/posts?${params}`);
    return this.handleResponse(response);
  }

  async getPost(postId) {
    const response = await fetch(`${API_URL}/posts/${postId}`);
    return this.handleResponse(response);
  }

  // Helper System
  async getHelperQuiz() {
    const response = await fetch(`${API_URL}/helpers/quiz`);
    return this.handleResponse(response);
  }

  async submitHelperQuiz(userId, answers) {
    const response = await fetch(`${API_URL}/helpers/quiz/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, answers })
    });
    return this.handleResponse(response);
  }

  async verifyHelper(userId) {
    const response = await fetch(`${API_URL}/helpers/verify/${userId}`);
    return this.handleResponse(response);
  }

  async getHelperDashboard(helperId) {
    const response = await fetch(`${API_URL}/helpers/dashboard/${helperId}`);
    return this.handleResponse(response);
  }

  // Chat
  async startChat(postId, helperId, studentId) {
    const response = await fetch(`${API_URL}/chat/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        post_id: postId,
        helper_id: helperId,
        student_id: studentId
      })
    });
    return this.handleResponse(response);
  }

  async getChatMessages(chatId, userId) {
    const response = await fetch(`${API_URL}/chat/${chatId}/messages?user_id=${userId}`);
    return this.handleResponse(response);
  }

  async endChat(chatId, userId, reason = 'session_completed') {
    const response = await fetch(`${API_URL}/chat/${chatId}/end`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, reason })
    });
    return this.handleResponse(response);
  }

  async reportChat(chatId, userId, reason, description) {
    const response = await fetch(`${API_URL}/chat/${chatId}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId,
        reason,
        description
      })
    });
    return this.handleResponse(response);
  }

  // System
  async getHealth() {
    const response = await fetch(`${API_URL}/health`);
    return this.handleResponse(response);
  }

  // Helper method to handle responses
  async handleResponse(response) {
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Network error' }));
      throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }
    return response.json();
  }

  // WebSocket helper
  createWebSocket(chatId) {
    const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:8000';
    return new WebSocket(`${WS_URL}/chat/ws/${chatId}`);
  }
}

// Create and export singleton instance
const apiService = new APIService();
export default apiService;