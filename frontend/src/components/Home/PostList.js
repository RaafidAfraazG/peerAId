import React, { useState } from 'react';
import apiService from '../../services/api';

const PostForm = ({ anonymousId, onPostCreated }) => {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!message.trim()) {
      setError('Please enter a message');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await apiService.createPost(anonymousId, message.trim());
      
      if (result.success) {
        setMessage('');
        onPostCreated(result);
        
        if (!result.flagged) {
          // Show success message for non-flagged posts
          setTimeout(() => {
            alert('Your post has been shared anonymously. Helpers will be able to see it and offer support.');
          }, 100);
        }
      } else {
        setError(result.message || 'Failed to create post');
      }
    } catch (error) {
      setError('Failed to create post: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-blue-600 mb-2">Share Your Concern</h2>
        <p className="text-gray-600 text-sm">
          Share what's troubling you anonymously. Verified student helpers are here to listen and support you.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
            What's on your mind? <span className="text-gray-500">(Anonymous as {anonymousId})</span>
          </label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your thoughts, feelings, or what you're struggling with. This is a safe, judgment-free space..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows={6}
            maxLength={1000}
            disabled={isLoading}
          />
          <div className="text-right text-xs text-gray-500 mt-1">
            {message.length}/1000 characters
          </div>
        </div>

        <div className="mb-4 bg-blue-50 p-3 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">🔒 Your Privacy:</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Your real identity is never revealed</li>
            <li>• Only your anonymous ID is shown to helpers</li>
            <li>• Messages are monitored by AI for safety</li>
            <li>• Crisis situations get immediate attention</li>
          </ul>
        </div>

        <button
          type="submit"
          disabled={isLoading || !message.trim()}
          className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Sharing Anonymously...' : 'Share Anonymously'}
        </button>
      </form>

      <div className="mt-4 text-xs text-gray-500 text-center">
        <p>
          <strong>Crisis Resources:</strong> If you're in immediate danger, call 911. 
          For crisis support: National Suicide Prevention Lifeline 988 | Crisis Text Line: Text HOME to 741741
        </p>
      </div>
    </div>
  );
};

export default PostForm;