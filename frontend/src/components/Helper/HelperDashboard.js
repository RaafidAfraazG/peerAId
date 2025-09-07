import React, { useState, useEffect } from 'react';
import { CategoryBadge, RiskBadge, TimeBadge, CountBadge } from '../Common/Badge';
import apiService from '../../services/api';

const HelperDashboard = ({ helperId, onStartChat }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, [helperId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await apiService.getHelperDashboard(helperId);
      setDashboardData(data);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Failed to load helper dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  const filteredPosts = dashboardData?.available_posts?.filter(post => 
    selectedCategory === 'all' || post.category === selectedCategory
  ) || [];

  const categories = [
    { value: 'all', label: 'All Posts', icon: '📋' },
    { value: 'academic', label: 'Academic', icon: '📚' },
    { value: 'mental_health', label: 'Mental Health', icon: '🧠' },
    { value: 'career', label: 'Career', icon: '💼' },
    { value: 'relationships', label: 'Relationships', icon: '❤️' },
    { value: 'financial', label: 'Financial', icon: '💰' },
    { value: 'general', label: 'General', icon: '💬' }
  ];

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Dashboard Error</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadDashboard}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Helper Dashboard</h2>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 disabled:opacity-50"
          >
            <span className={refreshing ? 'animate-spin' : ''}>🔄</span>
            <span>Refresh</span>
          </button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-600">
              {dashboardData?.stats?.total_sessions || 0}
            </div>
            <div className="text-sm text-blue-800">Total Sessions</div>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-green-600">
              {dashboardData?.stats?.active_sessions || 0}
            </div>
            <div className="text-sm text-green-800">Active Chats</div>
          </div>
          
          <div className="bg-yellow-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {dashboardData?.stats?.avg_rating || 0}⭐
            </div>
            <div className="text-sm text-yellow-800">Avg Rating</div>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-purple-600">
              {dashboardData?.stats?.hours_helped || 0}h
            </div>
            <div className="text-sm text-purple-800">Hours Helped</div>
          </div>
        </div>

        {/* Helper Status */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="font-medium text-gray-800">Status: Available</span>
          </div>
          <div className="text-sm text-gray-600">
            Last active: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="bg-white p-4 rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Filter by Category</h3>
        <div className="flex flex-wrap gap-2">
          {categories.map(category => (
            <button
              key={category.value}
              onClick={() => setSelectedCategory(category.value)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === category.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>{category.icon}</span>
              <span>{category.label}</span>
              {category.value !== 'all' && (
                <CountBadge 
                  count={dashboardData?.category_counts?.[category.value] || 0}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Available Posts */}
      <div className="bg-white rounded-lg shadow-lg">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">
              Students Needing Help ({filteredPosts.length})
            </h3>
            <div className="text-sm text-gray-500">
              Updated {dashboardData?.last_updated ? new Date(dashboardData.last_updated).toLocaleTimeString() : 'now'}
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {filteredPosts.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-gray-400 text-6xl mb-4">📭</div>
              <h4 className="text-lg font-medium text-gray-600 mb-2">No Posts Available</h4>
              <p className="text-gray-500">
                {selectedCategory === 'all' 
                  ? "No students currently need help. Check back soon!"
                  : `No posts in the ${selectedCategory.replace('_', ' ')} category right now.`
                }
              </p>
            </div>
          ) : (
            filteredPosts.map(post => (
              <PostCard 
                key={post.id} 
                post={post} 
                helperId={helperId}
                onStartChat={onStartChat}
              />
            ))
          )}
        </div>
      </div>

      {/* Helper Guidelines */}
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">🤝 Helper Guidelines</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-green-800 mb-3">✅ Best Practices</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>• Listen actively and without judgment</li>
              <li>• Ask open-ended questions to understand</li>
              <li>• Validate their feelings and experiences</li>
              <li>• Share resources and coping strategies</li>
              <li>• Maintain confidentiality at all times</li>
              <li>• Take breaks to prevent burnout</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-red-800 mb-3">⚠️ Crisis Signs</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>• Direct mentions of suicide or self-harm</li>
              <li>• Detailed plans for harming self/others</li>
              <li>• Extreme hopelessness or despair</li>
              <li>• Substance abuse or dangerous behaviors</li>
              <li>• Immediate safety concerns</li>
              <li>• Disconnect from reality</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
          <div className="flex items-start space-x-3">
            <span className="text-red-600 text-xl">🚨</span>
            <div>
              <h4 className="font-medium text-red-800">Crisis Response Protocol</h4>
              <p className="text-sm text-red-700 mt-1">
                If you encounter crisis indicators, immediately guide the student to emergency resources:
                Crisis Hotline (988), Emergency Services (911), or Crisis Text Line (741741).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PostCard = ({ post, helperId, onStartChat }) => {
  const [helping, setHelping] = useState(false);

  const handleStartChat = async () => {
    setHelping(true);
    try {
      await onStartChat(post.id, helperId, post.user_id);
    } catch (error) {
      console.error('Failed to start chat:', error);
    } finally {
      setHelping(false);
    }
  };

  const truncateText = (text, maxLength = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div className="p-6 hover:bg-gray-50 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <CategoryBadge category={post.category} />
          <RiskBadge isHighRisk={post.is_high_risk} />
          <TimeBadge timestamp={post.created_at} />
        </div>
        
        <div className="flex items-center text-sm text-gray-500">
          <span className="mr-1">👁</span>
          <span>{post.view_count || 0} views</span>
        </div>
      </div>

      <h4 className="text-lg font-semibold text-gray-800 mb-2">{post.title}</h4>
      
      <p className="text-gray-600 mb-4">
        {truncateText(post.content)}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <span>By: {post.anonymous_id}</span>
          {post.is_high_risk && (
            <span className="text-red-600 font-medium">⚠️ Requires immediate attention</span>
          )}
        </div>

        <button
          onClick={handleStartChat}
          disabled={helping}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
            post.is_high_risk
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {helping ? (
            <span className="flex items-center space-x-2">
              <span className="animate-spin">⟳</span>
              <span>Starting...</span>
            </span>
          ) : (
            <span className="flex items-center space-x-2">
              <span>💬</span>
              <span>{post.is_high_risk ? 'Help Urgently' : 'Help This Student'}</span>
            </span>
          )}
        </button>
      </div>
    </div>
  );
};

export default HelperDashboard;