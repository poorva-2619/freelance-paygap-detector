import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, TrendingDown, Users, Clock } from 'lucide-react';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    gender: 'PREFER_NOT_TO_SAY',
    specialization: 'Web Development',
    experienceLevel: 'MID',
    expectedHourlyRate: '',
    country: 'India'
  });

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const payload = { ...formData, expectedHourlyRate: Number(formData.expectedHourlyRate) };
      delete payload.confirmPassword;

      const response = await axiosInstance.post('/api/auth/register', payload);
      login(response.data.token, {
          userId: response.data.userId,
          name: response.data.name,
          email: response.data.email
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Email might already be in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 flex-col-reverse lg:flex-row shadow-2xl">
      {/* Left Form Side */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:w-1/2 lg:px-20 xl:px-24 bg-white overflow-y-auto">
        <div className="mx-auto w-full max-w-lg">
          <div className="flex items-center space-x-3 mb-8 lg:hidden">
            <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg shadow">
              FD
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Freelance Detector</h1>
          </div>

          <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Create an account</h2>
          <p className="text-sm text-gray-600 mb-8">Start tracking your worth and managing risk correctly.</p>

          {error && (
            <div className="rounded-lg bg-danger-light p-4 mb-6 flex items-center shadow-sm border border-[#f5d5d5]">
                <AlertCircle className="w-5 h-5 text-danger mr-3 flex-shrink-0" />
                <p className="text-sm text-danger font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                <input required type="text" name="name" value={formData.name} onChange={handleChange}
                  className="mt-1 appearance-none block w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email Address</label>
                <input required type="email" name="email" value={formData.email} onChange={handleChange}
                  className="mt-1 appearance-none block w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
               <div>
                  <label className="block text-sm font-medium text-gray-700">Password</label>
                  <input required minLength={6} type="password" name="password" value={formData.password} onChange={handleChange}
                    className="mt-1 appearance-none block w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" placeholder="Min 6 chars" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700">Confirm Password</label>
                  <input required type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                     className="mt-1 appearance-none block w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
               </div>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">Specialization</label>
                <select name="specialization" value={formData.specialization} onChange={handleChange}
                  className="mt-1 block w-full pl-3 pr-10 py-2.5 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-lg shadow-sm border bg-white">
                  <option>Web Development</option>
                  <option>Graphic Design</option>
                  <option>Content Writing</option>
                  <option>UI/UX Design</option>
                  <option>Video Editing</option>
                  <option>Mobile Development</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Experience Level</label>
                <select name="experienceLevel" value={formData.experienceLevel} onChange={handleChange}
                  className="mt-1 block w-full pl-3 pr-10 py-2.5 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-lg shadow-sm border bg-white">
                  <option value="JUNIOR">Junior (0-2 years)</option>
                  <option value="MID">Mid (3-5 years)</option>
                  <option value="SENIOR">Senior (5+ years)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange}
                  className="mt-1 block w-full pl-3 pr-10 py-2.5 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-lg shadow-sm border bg-white">
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="NON_BINARY">Non-binary</option>
                  <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Rate (₹/hr)</label>
                <input required type="number" min="0" step="0.01" name="expectedHourlyRate" value={formData.expectedHourlyRate} onChange={handleChange}
                    className="mt-1 appearance-none block w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" placeholder="e.g. 500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Country</label>
                <input required type="text" name="country" value={formData.country} onChange={handleChange}
                    className="mt-1 appearance-none block w-full px-3 py-2.5 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-bold text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all mt-6 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {loading ? (
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : 'Start Tracking'}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary hover:text-primary-dark transition-colors">
              Log in here
            </Link>
          </p>
        </div>
      </div>

      {/* Right Graphic Side */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary text-white p-12 flex-col justify-center items-center relative overflow-hidden">
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-primary-dark opacity-60 blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-[#15805d] opacity-50 blur-2xl" />
        
        <div className="z-10 w-full max-w-md 2xl:max-w-lg">
          <div className="flex items-center space-x-3 mb-12 w-full justify-center">
            <div className="w-14 h-14 bg-white text-primary rounded-full flex items-center justify-center font-bold text-2xl shadow-xl">
              FD
            </div>
            <h1 className="text-4xl font-bold tracking-tight">Freelance Detector</h1>
          </div>

          <h2 className="text-4xl font-extrabold mb-14 text-center text-primary-light leading-snug drop-shadow-md">
            Join thousands of freelancers tracking their worth
          </h2>
          
          <div className="space-y-6">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-2xl flex items-center shadow-2xl transform transition-all hover:scale-[1.02] duration-300">
              <div className="bg-danger text-white p-3.5 rounded-xl mr-5 shadow-inner">
                <TrendingDown className="h-7 w-7" />
              </div>
              <div>
                <p className="text-primary-light text-xs font-bold uppercase tracking-widest mb-1 opacity-90">Avg Pay Gap</p>
                <p className="text-4xl font-black tracking-tight">-18%</p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-2xl flex items-center shadow-2xl transform transition-all hover:scale-[1.02] duration-300">
              <div className="bg-warning text-white p-3.5 rounded-xl mr-5 shadow-inner">
                <Users className="h-7 w-7" />
              </div>
              <div>
                <p className="text-primary-light text-xs font-bold uppercase tracking-widest mb-1 opacity-90">Freelancers Underpaid</p>
                <p className="text-4xl font-black tracking-tight">67%</p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-2xl flex items-center shadow-2xl transform transition-all hover:scale-[1.02] duration-300">
              <div className="bg-safe text-white p-3.5 rounded-xl mr-5 shadow-inner">
                <Clock className="h-7 w-7" />
              </div>
              <div>
                <p className="text-primary-light text-xs font-bold uppercase tracking-widest mb-1 opacity-90">Avg Payment Delay</p>
                <p className="text-4xl font-black tracking-tight">12 days</p>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    
    </div>
  );
}
