import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Sliders, RefreshCw, AlertCircle, Edit, Fuel, Users, Car, MapPin, Calendar, Search, ArrowUpRight, BarChart2 } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [quotas, setQuotas] = useState([]);
  const [transactions, setTransactions] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Quota edit state
  const [editingCategory, setEditingCategory] = useState('');
  const [newLimitInput, setNewLimitInput] = useState('');
  const [quotaSaving, setQuotaSaving] = useState(false);

  // Search filter state
  const [searchTerm, setSearchTerm] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, quotasRes, transRes] = await Promise.all([
        api.get('/api/admin/stats.php'),
        api.get('/api/admin/quotas.php'),
        api.get('/api/admin/transactions.php')
      ]);

      setStats(statsRes.data);
      setQuotas(quotasRes.data.quotas);
      setTransactions(transRes.data.transactions);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch admin metrics. Verify the backend connection settings and ensure MySQL is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleEditQuotaClick = (cat) => {
    setEditingCategory(cat.vehicle_category);
    setNewLimitInput(cat.weekly_limit_liters);
  };

  const handleUpdateQuota = async (e) => {
    e.preventDefault();
    if (!editingCategory || parseFloat(newLimitInput) <= 0) return;

    setQuotaSaving(true);
    setError('');
    try {
      await api.post('/api/admin/quotas.php', {
        vehicle_category: editingCategory,
        weekly_limit_liters: parseFloat(newLimitInput)
      });
      
      // Reset edit state and refresh details
      setEditingCategory('');
      setNewLimitInput('');
      
      // Simple reload of data
      await fetchAdminData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to update quota limit.");
    } finally {
      setQuotaSaving(false);
    }
  };

  const filteredTransactions = transactions.filter(t => 
    t.vehicle_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.station_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.owner_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.pumper_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight m-0 text-left flex items-center gap-3">
            <div className="p-2 bg-emerald-600/10 border border-emerald-500/25 rounded-xl">
              <Sliders className="h-6 w-6 text-emerald-500" />
            </div>
            Admin Overview Control
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Real-time analytics, weekly limits override, and complete audit trail.
          </p>
        </div>
        <button
          onClick={fetchAdminData}
          className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 border border-gray-700 hover:bg-gray-750 text-gray-300 font-semibold rounded-xl text-sm transition-all"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh Stats
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-950/45 border border-red-900/50 rounded-2xl flex items-start gap-3 text-red-300 text-sm animate-in fade-in duration-200">
          <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="h-10 w-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400 text-sm">Loading admin dashboard analytics...</p>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 shadow-lg">
              <div className="flex items-center justify-between mb-3 text-gray-400">
                <span className="text-xs font-bold uppercase tracking-wider">Total Vehicles</span>
                <Car className="h-5 w-5 text-emerald-500" />
              </div>
              <p className="text-3xl font-black text-white font-mono">{stats?.stats.total_vehicles}</p>
              <span className="text-xxs text-gray-500 block mt-1">Active registrations</span>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 shadow-lg">
              <div className="flex items-center justify-between mb-3 text-gray-400">
                <span className="text-xs font-bold uppercase tracking-wider">Total Owners</span>
                <Users className="h-5 w-5 text-indigo-500" />
              </div>
              <p className="text-3xl font-black text-white font-mono">{stats?.stats.total_users}</p>
              <span className="text-xxs text-gray-500 block mt-1">Registered consumers</span>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 shadow-lg">
              <div className="flex items-center justify-between mb-3 text-gray-400">
                <span className="text-xs font-bold uppercase tracking-wider">Pumped Today</span>
                <Fuel className="h-5 w-5 text-amber-500" />
              </div>
              <p className="text-3xl font-black text-white font-mono">{stats?.stats.daily_fuel_liters.toFixed(1)} <span className="text-sm font-bold text-gray-400">L</span></p>
              <span className="text-xxs text-gray-500 block mt-1">Fuel dispensed today</span>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 shadow-lg">
              <div className="flex items-center justify-between mb-3 text-gray-400">
                <span className="text-xs font-bold uppercase tracking-wider">Pumped This Week</span>
                <Calendar className="h-5 w-5 text-emerald-500" />
              </div>
              <p className="text-3xl font-black text-white font-mono">{stats?.stats.weekly_fuel_liters.toFixed(1)} <span className="text-sm font-bold text-gray-400">L</span></p>
              <span className="text-xxs text-gray-500 block mt-1">Dynamic weekly sum</span>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 shadow-lg">
              <div className="flex items-center justify-between mb-3 text-gray-400">
                <span className="text-xs font-bold uppercase tracking-wider">Stations Active</span>
                <MapPin className="h-5 w-5 text-purple-500" />
              </div>
              <p className="text-3xl font-black text-white font-mono">{stats?.stats.active_stations}</p>
              <span className="text-xxs text-gray-500 block mt-1">Unique logged stations</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left/Middle Columns: Quotas overrides & Fuel Distribution */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Quotas Administration Table */}
              <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                  <Sliders className="h-5 w-5 text-emerald-500" />
                  Manage Category Limits (Liters / Week)
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-800 text-xs font-bold text-gray-400 uppercase tracking-wider">
                        <th className="py-3 px-4">Vehicle Category</th>
                        <th className="py-3 px-4 text-right">Weekly Limit</th>
                        <th className="py-3 px-4 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-850">
                      {quotas.map((q) => (
                        <tr key={q.id} className="text-sm hover:bg-gray-850/30 transition-colors">
                          <td className="py-3.5 px-4 font-semibold text-white">{q.vehicle_category}</td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-white">
                            {editingCategory === q.vehicle_category ? (
                              <input
                                type="number"
                                step="1"
                                min="1"
                                value={newLimitInput}
                                onChange={(e) => setNewLimitInput(e.target.value)}
                                className="w-20 px-2 py-1 bg-gray-800 border border-gray-700 rounded text-right text-white font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                              />
                            ) : (
                              `${parseFloat(q.weekly_limit_liters).toFixed(1)} L`
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            {editingCategory === q.vehicle_category ? (
                              <form onSubmit={handleUpdateQuota} className="inline-flex gap-1.5 justify-center">
                                <button
                                  type="submit"
                                  disabled={quotaSaving}
                                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold"
                                >
                                  {quotaSaving ? '...' : 'Save'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingCategory('')}
                                  className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded text-xs"
                                >
                                  Cancel
                                </button>
                              </form>
                            ) : (
                              <button
                                onClick={() => handleEditQuotaClick(q)}
                                className="inline-flex items-center gap-1 px-3 py-1 bg-gray-800 hover:bg-gray-755 text-emerald-400 hover:text-emerald-300 rounded-lg text-xs font-semibold transition-colors"
                              >
                                <Edit className="h-3 w-3" />
                                Edit Limit
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Fuel Distribution Metrics Breakdown */}
              <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                  <BarChart2 className="h-5 w-5 text-indigo-500" />
                  Fuel Distribution Share (Total Liters Pumped)
                </h3>
                
                <div className="space-y-5">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">By Vehicle Category</h4>
                    {stats?.by_category.length === 0 ? (
                      <p className="text-sm text-gray-500">No data logged yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {stats?.by_category.map((c) => {
                          const totalAll = stats.by_category.reduce((sum, item) => sum + parseFloat(item.total_liters), 0);
                          const percentage = totalAll > 0 ? (parseFloat(c.total_liters) / totalAll) * 100 : 0;
                          return (
                            <div key={c.vehicle_category} className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-300 font-semibold">{c.vehicle_category}</span>
                                <span className="text-gray-400 font-mono">{parseFloat(c.total_liters).toFixed(1)} L ({percentage.toFixed(0)}%)</span>
                              </div>
                              <div className="w-full bg-gray-850 h-2 rounded-full overflow-hidden border border-gray-800">
                                <div
                                  className="h-full bg-emerald-600 rounded-full"
                                  style={{ width: `${percentage}%` }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="pt-5 border-t border-gray-850 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">By Fuel Type</h4>
                      {stats?.by_fuel_type.length === 0 ? (
                        <p className="text-sm text-gray-500">No data logged yet.</p>
                      ) : (
                        <div className="space-y-3">
                          {stats?.by_fuel_type.map((f) => {
                            const totalAll = stats.by_fuel_type.reduce((sum, item) => sum + parseFloat(item.total_liters), 0);
                            const percentage = totalAll > 0 ? (parseFloat(f.total_liters) / totalAll) * 100 : 0;
                            return (
                              <div key={f.fuel_type} className="space-y-1">
                                <div className="flex justify-between text-xs">
                                  <span className="text-gray-300 font-semibold">{f.fuel_type}</span>
                                  <span className="text-gray-400 font-mono">{parseFloat(f.total_liters).toFixed(1)} L</span>
                                </div>
                                <div className="w-full bg-gray-850 h-2 rounded-full overflow-hidden border border-gray-800">
                                  <div
                                    className={`h-full rounded-full ${f.fuel_type === 'Petrol' ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                    style={{ width: `${percentage}%` }}
                                  ></div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Transaction Logs Audit Trail */}
            <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl h-full flex flex-col">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-white mb-2">Audit Logs Trail</h3>
                <p className="text-xs text-gray-400">Complete transaction history of fuel pumping events.</p>
              </div>

              {/* Search Bar */}
              <div className="relative mb-4">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                  <Search className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search plate, station, name..."
                  className="block w-full pl-10 pr-4 py-2 bg-gray-850 border border-gray-750 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-xs"
                />
              </div>

              {/* Log List */}
              <div className="space-y-3 overflow-y-auto max-h-[500px] pr-1.5 scrollbar-thin scrollbar-thumb-gray-800">
                {filteredTransactions.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <p className="text-sm">No transaction matches found.</p>
                  </div>
                ) : (
                  filteredTransactions.map((t) => (
                    <div
                      key={t.id}
                      className="p-4 bg-gray-850/40 border border-gray-800 rounded-2xl space-y-2 hover:border-gray-750 transition-all text-xs"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-mono font-bold text-white tracking-wider text-sm">{t.vehicle_number}</span>
                        <span className={`px-2 py-0.5 rounded-full border uppercase font-semibold text-[10px] ${
                          t.fuel_type === 'Petrol' ? 'bg-amber-950/60 border-amber-900/50 text-amber-400' : 'bg-emerald-950/60 border-emerald-900/50 text-emerald-400'
                        }`}>
                          {t.fuel_type}
                        </span>
                      </div>

                      <div className="flex justify-between text-gray-400">
                        <span>Liters: <strong className="text-white font-mono">{t.liters_pumped.toFixed(1)} L</strong></span>
                        <span>Remaining: <strong className="text-white font-mono">{t.remaining_quota.toFixed(1)} L</strong></span>
                      </div>

                      <div className="text-[10px] text-gray-500 border-t border-gray-800/60 pt-2 space-y-0.5">
                        <p>Station: <span className="text-gray-400 font-mono">{t.station_id}</span></p>
                        <p>Pumper: <span className="text-gray-400">{t.pumper_name}</span></p>
                        <p>Date: <span className="text-gray-400 font-mono">{new Date(t.transaction_date).toLocaleString()}</span></p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
