import React, { useState } from 'react';
import { HelperBadge, StatusBadge } from './Badge';

const Navigation = ({ 
  user, 
  isHelper, 
  systemStatus, 
  onBecomeHelper, 
  onRefreshPosts, 
  onSignOut,
  currentView,
  onViewChange 
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSystemStatus, setShowSystemStatus] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home', icon: '🏠', available: true },
    { id: 'posts', label: 'Posts', icon: '📝', available: isHelper },
    { id: 'chat', label: 'Chat', icon: '💬', available: true },
    { id: 'help', label: 'Get Help', icon: '🆘', available: !isHelper }
  ];

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">PeerAid</h1>
              <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                v2.0
              </span>
            </div>
            
            {/* Navigation Items */}
            <div className="hidden md:flex items-center space-x-1">
              {navItems.map(item => (
                item.available && (
                  <button
                    key={item.id}
                    onClick={() => onViewChange?.(item.id)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      currentView === item.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                )
              ))}
            </div>
          </div>

          {/* User Section */}
          <div className="flex items-center space-x-4">
            {/* System Status Indicator */}
            {systemStatus && (
              <div className="relative">
                <button
                  onClick={() => setShowSystemStatus(!showSystemStatus)}
                  className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-800"
                  title="System Status"
                >
                  <span className={`w-2 h-2 rounded-full ${
                    systemStatus.services.firebase && systemStatus.services.ai_moderation 
                      ? 'bg-green-500' 
                      : 'bg-yellow-500'
                  }`}></span>
                  <span className="hidden sm:inline">Status</span>
                </button>

                {showSystemStatus && (
                  <div className="absolute right-0 top-8 bg-white rounded-lg shadow-lg border p-4 w-64 z-50">
                    <h4 className="font-semibold text-gray-800 mb-3">System Status</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span>Firebase Database</span>
                        <StatusBadge status={systemStatus.services.firebase ? 'online' : 'offline'} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span>AI Moderation</span>
                        <StatusBadge status={systemStatus.services.ai_moderation ? 'online' : 'offline'} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span>WebSocket Chat</span>
                        <StatusBadge status="online" />
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t text-xs text-gray-500">
                      Last checked: {new Date().toLocaleTimeString()}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Helper Actions */}
            {isHelper && (
              <div className="flex items-center space-x-2">
                <HelperBadge verified={true} />
                <button
                  onClick={onRefreshPosts}
                  className="text-green-600 hover:text-green-800 p-1 rounded"
                  title="Refresh Posts"
                >
                  🔄
                </button>
              </div>
            )}

            {/* Become Helper Button */}
            {!isHelper && (
              <button
                onClick={onBecomeHelper}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
              >
                <span className="flex items-center space-x-1">
                  <span>🎓</span>
                  <span className="hidden sm:inline">Become Helper</span>
                </span>
              </button>
            )}

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100"
              >
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                  {user?.anonymousId?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <span className="hidden md:block text-sm font-medium">
                  {user?.anonymousId || 'Anonymous'}
                </span>
                <span className="text-gray-400">▼</span>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-12 bg-white rounded-lg shadow-lg border py-2 w-56 z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">
                      {user?.anonymousId || 'Anonymous User'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {isHelper ? 'Verified Helper' : 'Student'}
                    </p>
                  </div>
                  
                  <div className="py-1">
                    <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2">
                      <span>👤</span>
                      <span>Profile Settings</span>
                    </button>
                    
                    <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2">
                      <span>🔔</span>
                      <span>Notifications</span>
                    </button>
                    
                    <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2">
                      <span>❓</span>
                      <span>Help & Support</span>
                    </button>
                    
                    <hr className="my-1" />
                    
                    <button
                      onClick={onSignOut}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                    >
                      <span>🚪</span>
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-gray-200 py-2">
          <div className="flex items-center justify-around">
            {navItems.map(item => (
              item.available && (
                <button
                  key={item.id}
                  onClick={() => onViewChange?.(item.id)}
                  className={`flex flex-col items-center space-y-1 py-2 px-3 rounded-lg text-xs ${
                    currentView === item.id
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-gray-600'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              )
            ))}
          </div>
        </div>
      </div>

      {/* Click outside handlers */}
      {(showUserMenu || showSystemStatus) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowUserMenu(false);
            setShowSystemStatus(false);
          }}
        />
      )}
    </nav>
  );
};

export default Navigation;