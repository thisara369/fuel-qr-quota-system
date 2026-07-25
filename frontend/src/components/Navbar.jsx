import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getApiBaseUrl, updateApiBaseUrl } from '../services/api';
import { Fuel, LogOut, QrCode, LayoutDashboard, Car, Settings, User, Sliders } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAdmin, isPumper, isUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showSettings, setShowSettings] = useState(false);
  const [apiUrlInput, setApiUrlInput] = useState(getApiBaseUrl());

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    updateApiBaseUrl(apiUrlInput);
    setShowSettings(false);
  };

  const isActive = (path) => location.pathname === path;

  const linkClass = (path) => `
    flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
    ${isActive(path) 
      ? 'bg-emerald-650 text-white shadow-md shadow-emerald-500/20' 
      : 'text-gray-300 hover:bg-gray-800 hover:text-white'}
  `;

  return (
    <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 text-white font-extrabold text-xl tracking-tight">
              <div className="p-2 bg-emerald-600 rounded-lg">
                <Fuel className="h-6 w-6 text-white" />
              </div>
              <span className="bg-gradient-to-r from-emerald-400 to-green-400 bg-clip-text text-transparent">FuelQR</span>
            </Link>
          </div>

          {/* Navigation Links */}
          {user && (
            <div className="hidden md:flex items-center gap-2">
              {isUser() && (
                <>
                  <Link to="/dashboard" className={linkClass('/dashboard')}>
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <Link to="/register-vehicle" className={linkClass('/register-vehicle')}>
                    <Car className="h-4 w-4" />
                    Register Vehicle
                  </Link>
                </>
              )}

              {isPumper() && (
                <Link to="/scan" className={linkClass('/scan')}>
                  <QrCode className="h-4 w-4" />
                  QR Scanner
                </Link>
              )}

              {isAdmin() && (
                <Link to="/admin" className={linkClass('/admin')}>
                  <Sliders className="h-4 w-4" />
                  Admin Control
                </Link>
              )}
            </div>
          )}

          {/* Right Side Options */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-colors"
              title="API Backend Settings"
            >
              <Settings className="h-5 w-5" />
            </button>

            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-sm font-semibold text-white">{user.name}</span>
                  <span className="text-xs text-emerald-400 uppercase tracking-widest font-semibold">{user.role}</span>
                </div>
                <div className="p-1.5 bg-gray-800 rounded-full border border-gray-700">
                  <User className="h-5 w-5 text-gray-300" />
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-400 hover:text-white hover:bg-red-950/40 border border-red-900/30 rounded-lg transition-all"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white border border-gray-700 hover:bg-gray-800 rounded-lg transition-all"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* API Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Settings className="h-5 w-5 text-emerald-500" />
              API Connection Settings
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              Configure the connection URL for your local PHP/XAMPP backend server.
            </p>
            <form onSubmit={handleSaveSettings}>
              <div className="mb-4">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Backend API Base URL
                </label>
                <input
                  type="text"
                  required
                  value={apiUrlInput}
                  onChange={(e) => setApiUrlInput(e.target.value)}
                  placeholder="e.g. http://localhost/QR/backend"
                  className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-mono text-sm"
                />
              </div>
              
              <div className="bg-emerald-950/30 border border-emerald-900/50 rounded-xl p-3 mb-4">
                <p className="text-xs text-emerald-300 leading-relaxed">
                  <strong>XAMPP Default:</strong> <code>http://localhost/QR/backend</code><br/>
                  <strong>PHP Built-in Server:</strong> <code>http://localhost:8000</code>
                </p>
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setApiUrlInput(DEFAULT_URL);
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
                >
                  Reset Default
                </button>
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors border border-gray-800 hover:bg-gray-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-lg shadow-emerald-500/20 transition-all"
                >
                  Save & Reload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
