import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { QRCodeCanvas } from 'qrcode.react';
import { Car, Download, QrCode, AlertCircle, RefreshCw, Fuel, Calendar, PlusCircle } from 'lucide-react';

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeQrVehicle, setActiveQrVehicle] = useState(null);
  
  const qrRef = useRef(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/api/vehicle/dashboard.php?user_id=${user.id}`);
      setVehicles(response.data.vehicles);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch dashboard data. Make sure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user.id]);

  const downloadQrCode = (vehicleNumber) => {
    const canvas = document.getElementById(`qr-canvas-${vehicleNumber}`);
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `FuelQR_${vehicleNumber}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight m-0 text-left">My Quota Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">
            Manage your registered vehicles and monitor your weekly fuel quotas.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchDashboardData}
            className="p-2.5 bg-gray-800 border border-gray-700 hover:bg-gray-700 text-gray-300 rounded-xl transition-all"
            title="Refresh Data"
          >
            <RefreshCw className="h-5 w-5" />
          </button>
          <button
            onClick={() => navigate('/register-vehicle')}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/20 transition-all text-sm"
          >
            <PlusCircle className="h-4.5 w-4.5" />
            Register Vehicle
          </button>
        </div>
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
          <p className="text-gray-400 text-sm">Loading your vehicles...</p>
        </div>
      ) : vehicles.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-12 text-center shadow-xl max-w-xl mx-auto">
          <div className="inline-flex p-4 bg-gray-800 border border-gray-700 rounded-2xl mb-4 text-gray-400">
            <Car className="h-12 w-12" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No Registered Vehicles</h3>
          <p className="text-gray-400 text-sm mb-6 leading-relaxed">
            You must register your vehicle to generate a Fuel QR code and start receiving your weekly fuel quota allocation.
          </p>
          <button
            onClick={() => navigate('/register-vehicle')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-2xl shadow-lg shadow-emerald-500/20 transition-all"
          >
            Register Your First Vehicle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Vehicles List */}
          <div className="lg:col-span-2 space-y-6">
            {vehicles.map((v) => {
              const usagePercent = Math.min(100, (v.liters_pumped_this_week / v.weekly_limit) * 100);
              
              return (
                <div
                  key={v.id}
                  className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl relative overflow-hidden transition-all hover:border-gray-750"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-955/60 border border-emerald-900/50 text-emerald-400 rounded-full uppercase tracking-wider">
                          {v.vehicle_category}
                        </span>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border uppercase tracking-wider ${
                          v.fuel_type === 'Petrol' 
                            ? 'bg-amber-950/60 border-amber-900/50 text-amber-400' 
                            : 'bg-emerald-950/60 border-emerald-900/50 text-emerald-400'
                        }`}>
                          {v.fuel_type}
                        </span>
                      </div>
                      <h2 className="text-2xl font-extrabold text-white tracking-wider font-mono">
                        {v.vehicle_number}
                      </h2>
                      <p className="text-xs text-gray-500 font-mono mt-0.5">Chassis: {v.chassis_number}</p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-gray-400 block mb-0.5">Remaining Quota</span>
                      <span className="text-3xl font-black text-white font-mono">
                        {v.remaining_quota.toFixed(1)} <span className="text-sm font-bold text-gray-400">L</span>
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-6">
                    <div className="flex justify-between text-xs text-gray-400 mb-2">
                      <span>Fuel Pumped: <strong>{v.liters_pumped_this_week.toFixed(1)} L</strong></span>
                      <span>Weekly Limit: <strong>{v.weekly_limit.toFixed(1)} L</strong></span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-3.5 overflow-hidden border border-gray-700">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          usagePercent >= 90 
                            ? 'bg-red-500' 
                            : usagePercent >= 75 
                            ? 'bg-amber-500' 
                            : 'bg-emerald-600'
                        }`}
                        style={{ width: `${usagePercent}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveQrVehicle(v)}
                      className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gray-800 border border-gray-700 hover:bg-gray-750 hover:text-white text-gray-300 font-semibold rounded-2xl text-sm transition-all"
                    >
                      <QrCode className="h-4.5 w-4.5" />
                      View Digital QR
                    </button>
                    <button
                      onClick={() => downloadQrCode(v.vehicle_number)}
                      className="px-4 py-3 bg-emerald-600/10 border border-emerald-500/25 hover:bg-emerald-600/20 text-emerald-400 hover:text-emerald-300 font-semibold rounded-2xl text-sm transition-all"
                      title="Download QR Code"
                    >
                      <Download className="h-4.5 w-4.5" />
                    </button>
                    {/* Hidden canvas for downloading */}
                    <div className="hidden">
                      <QRCodeCanvas
                        id={`qr-canvas-${v.vehicle_number}`}
                        value={v.qr_code_token}
                        size={300}
                        level="H"
                        includeMargin={true}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* QR Side Preview (Large Screens) */}
          <div>
            {activeQrVehicle ? (
              <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl sticky top-24 text-center">
                <h3 className="text-lg font-bold text-white mb-2">Digital Fuel QR Code</h3>
                <p className="text-xs text-gray-400 mb-6 font-mono">{activeQrVehicle.vehicle_number}</p>

                <div className="inline-flex p-4 bg-white rounded-3xl mb-6 shadow-lg shadow-white/5 border border-gray-200">
                  <QRCodeCanvas
                    value={activeQrVehicle.qr_code_token}
                    size={220}
                    level="H"
                    includeMargin={false}
                  />
                </div>

                <div className="bg-emerald-955/20 border border-emerald-900/30 rounded-2xl p-4 text-xs text-emerald-300 text-left mb-6 leading-relaxed">
                  <p className="font-semibold text-emerald-400 mb-1 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" /> Quota Info:
                  </p>
                  Present this QR code to the station operator. Quotas are allocated dynamically and refresh weekly.
                </div>

                <button
                  onClick={() => downloadQrCode(activeQrVehicle.vehicle_number)}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-2xl shadow-lg shadow-emerald-500/20 transition-all text-sm flex justify-center items-center gap-2"
                >
                  <Download className="h-4.5 w-4.5" />
                  Download Digital QR
                </button>
              </div>
            ) : (
              <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-xl sticky top-24 text-center text-gray-500">
                <QrCode className="h-16 w-16 mx-auto mb-4 opacity-30 text-gray-400" />
                <h3 className="text-md font-semibold text-gray-400 mb-1">QR Code Viewer</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Click on "View Digital QR" for any vehicle card on the left to render and download your QR pass.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
