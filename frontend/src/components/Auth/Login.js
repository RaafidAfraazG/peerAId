import React, { useState } from 'react';
import apiService from '../../services/api';

const Login = ({ onLogin, isRegistering, setIsRegistering }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = isRegistering 
        ? await apiService.register(email, password)
        : await apiService.login(email, password);

      if (result.success) {
        onLogin(result.user_id, result.anonymous_id);
      } else {
        setError(result.message || 'Authentication failed');
      }
    } catch (error) {
      setError(error.message || 'Network error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-blue-600 mb-2">
          {isRegistering ? 'Join PeerAid' : 'Welcome Back'}
        </h2>
        <p className="text-gray-600">
          {isRegistering 
            ? 'Get anonymous support from verified student helpers' 
            : 'Continue your anonymous journey'
          }
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            placeholder="your.email@university.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
            disabled={isLoading}
          />
        </div>

        <div className="mb-6">
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
            Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading 
            ? (isRegistering ? 'Creating Account...' : 'Signing In...')
            : (isRegistering ? 'Join PeerAid' : 'Sign In')
          }
        </button>
      </form>

      <div className="mt-6 text-center">
        <button
          onClick={() => setIsRegistering(!isRegistering)}
          className="text-blue-600 hover:text-blue-800 text-sm"
          disabled={isLoading}
        >
          {isRegistering 
            ? 'Already have an account? Sign in' 
            : 'Need an account? Join PeerAid'
          }
        </button>
      </div>

      {isRegistering && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">Privacy Promise:</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Your identity remains completely anonymous</li>
            <li>• Only you know your real name</li>
            <li>• All interactions use anonymous IDs</li>
            <li>• Your posts cannot be traced back to you</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default Login;