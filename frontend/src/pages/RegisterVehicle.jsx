import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Car, Hash, ShieldAlert, Award, ArrowLeft, Fuel, Info } from 'lucide-react';

const categories = [
  { name: 'Bike', quota: '10 Liters', value: 'Bike' },
  { name: 'Three-Wheeler', quota: '15 Liters', value: 'Three-Wheeler' },
  { name: 'Car', quota: '30 Liters', value: 'Car' },
  { name: 'Van', quota: '40 Liters', value: 'Van' },
  { name: 'Lorry', quota: '60 Liters', value: 'Lorry' },
  { name: 'Bus', quota: '80 Liters', value: 'Bus' }
];

const RegisterVehicle = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [vehicleNumber, setVehicleNumber] = useState('');
  const [chassisNumber, setChassisNumber] = useState('');
  const [category, setCategory] = useState('Car');
  const [fuelType, setFuelType] = useState('Petrol');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/api/vehicle/register.php', {
        user_id: user.id,
        vehicle_number: vehicleNumber.toUpperCase().trim(),
        chassis_number: chassisNumber.toUpperCase().trim(),
        vehicle_category: category,
        fuel_type: fuelType
      });
      setLoading(false);
      navigate('/dashboard');
    } catch (err) {
      setLoading(false);
      console.error(err);
      setError(err.response?.data?.error || "Failed to register vehicle. Please check for duplicate registration numbers.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back button */}
      <button
        onClick={() => navigate('/dashboard')}
        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6 text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Registration Form */}
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-2xl relative">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <div className="p-2 bg-emerald-600/10 border border-emerald-500/25 rounded-xl">
              <Car className="h-5 w-5 text-emerald-500" />
            </div>
            Register New Vehicle
          </h2>

          {error && (
            <div className="mb-6 p-4 bg-red-950/45 border border-red-900/50 rounded-2xl flex items-start gap-3 text-red-300 text-sm animate-in fade-in duration-200">
              <ShieldAlert className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Vehicle Registration Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                    <Car className="h-5 w-5" />
                  </div>
                  <input
                    type="text"
                    required
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    placeholder="e.g. WP CAD-4567"
                    className="block w-full pl-11 pr-4 py-3 bg-gray-800/80 border border-gray-700 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all uppercase font-mono text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Chassis Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                    <Hash className="h-5 w-5" />
                  </div>
                  <input
                    type="text"
                    required
                    value={chassisNumber}
                    onChange={(e) => setChassisNumber(e.target.value)}
                    placeholder="Enter chassis number"
                    className="block w-full pl-11 pr-4 py-3 bg-gray-800/80 border border-gray-700 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all uppercase font-mono text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Vehicle Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="block w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.name} ({cat.quota} / week)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Fuel Type
                </label>
                <div className="flex gap-4">
                  {['Petrol', 'Diesel'].map((t) => (
                    <label
                      key={t}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border text-sm font-semibold cursor-pointer transition-all ${
                        fuelType === t
                          ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400'
                          : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-800/50 hover:text-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="fuelType"
                        value={t}
                        checked={fuelType === t}
                        onChange={(e) => setFuelType(e.target.value)}
                        className="sr-only"
                      />
                      <Fuel className="h-4 w-4" />
                      {t}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-3.5 px-4 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-semibold rounded-2xl shadow-lg shadow-emerald-500/20 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Register Vehicle & Generate QR'
              )}
            </button>
          </form>
        </div>

        {/* Sidebar Quotas Information */}
        <div className="space-y-6">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 shadow-xl">
            <h3 className="text-md font-bold text-white mb-4 flex items-center gap-2">
              <Award className="h-4 w-4 text-emerald-500" />
              Weekly Quota Allowances
            </h3>
            <div className="divide-y divide-gray-800">
              {categories.map((cat) => (
                <div key={cat.value} className="flex justify-between py-3 text-sm">
                  <span className="text-gray-400 font-medium">{cat.name}</span>
                  <span className="text-white font-semibold">{cat.quota}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-3xl p-6 text-xs text-emerald-300 flex gap-3">
            <Info className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong className="text-emerald-400 block mb-1">Registration Guidelines:</strong>
              1. Ensure the vehicle registration format matches WP CAD-xxxx (Province Code optional).<br/>
              2. Duplicate registrations for the same license plate or chassis number will be automatically blocked by the system.<br/>
              3. The generated QR code will contain an encrypted unique token linked to this vehicle's quota profile.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterVehicle;
