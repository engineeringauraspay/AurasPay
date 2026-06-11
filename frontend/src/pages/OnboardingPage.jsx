import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import { Building2, Phone, MapPin, FileText, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import { countries } from '../utils/countries';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    legalTradeName: '',
    registeredAddress: '',
    companyMobile: '',
    taxNumber: ''
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    // Part 1: Company Information
    if (!formData.legalTradeName.trim()) {
      newErrors.legalTradeName = 'Legal/Trade Name is required';
    } else if (formData.legalTradeName.trim().length < 2) {
      newErrors.legalTradeName = 'Legal/Trade Name must be at least 2 characters';
    }

    if (!formData.registeredAddress.trim()) {
      newErrors.registeredAddress = 'Registered Address is required';
    } else if (formData.registeredAddress.trim().length < 10) {
      newErrors.registeredAddress = 'Registered Address must be at least 10 characters';
    }

    if (!formData.companyMobile.trim()) {
      newErrors.companyMobile = 'Company mobile number is required';
    } else if (!/^[+]?[\d\s\-()]+$/.test(formData.companyMobile.trim())) {
      newErrors.companyMobile = 'Invalid mobile number format';
    }

    if (formData.taxNumber.trim() && !/^[A-Za-z0-9\-\s]+$/.test(formData.taxNumber.trim())) {
      newErrors.taxNumber = 'Tax number must be alphanumeric';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Please fill in all required fields correctly');
      return;
    }

    setIsLoading(true);

    try {
      const response = await authAPI.completeOnboarding(formData);

      if (response.data.success) {
        updateUser(response.data.data.user);
        toast.success('Welcome to AURAS Pay!');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Onboarding error:', error);
      const errorMessage = error.response?.data?.error || 'Failed to complete onboarding';
      toast.error(errorMessage);

      if (error.response?.data?.details) {
        const backendErrors = {};
        error.response.data.details.forEach(detail => {
          backendErrors[detail.param] = detail.msg;
        });
        setErrors(backendErrors);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-3xl w-full">
        <div className="bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-700/50">
          {/* Header */}
          <div className="px-8 py-8 border-b border-gray-700/50">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Complete Your Business Profile</h1>
                <p className="text-gray-400 text-sm">Please provide your company information to get started</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {/* COMPANY INFORMATION */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-3 border-b border-blue-500/30">
                <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">Company Information</h2>
                  <p className="text-sm text-gray-400">Legal and business details</p>
                </div>
              </div>

              {/* Legal/Trade Name */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
                  <Building2 className="w-4 h-4 mr-2 text-gray-400" />
                  Legal / Trade Name <span className="text-red-400 ml-1">*</span>
                </label>
                <input
                  type="text"
                  value={formData.legalTradeName}
                  onChange={(e) => handleChange('legalTradeName', e.target.value)}
                  className={`w-full px-4 py-3 bg-gray-900/50 border ${errors.legalTradeName ? 'border-red-500/50 focus:border-red-500' : 'border-gray-700/50 focus:border-blue-500'} rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all`}
                  placeholder="Tech Solutions LLC"
                  disabled={isLoading}
                />
                {errors.legalTradeName && (
                  <p className="mt-1.5 text-sm text-red-400 flex items-center gap-1">
                    <span className="text-xs">⚠</span> {errors.legalTradeName}
                  </p>
                )}
              </div>

              {/* Registered Address */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
                  <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                  Registered Business Address <span className="text-red-400 ml-1">*</span>
                </label>
                <textarea
                  value={formData.registeredAddress}
                  onChange={(e) => handleChange('registeredAddress', e.target.value)}
                  className={`w-full px-4 py-3 bg-gray-900/50 border ${errors.registeredAddress ? 'border-red-500/50 focus:border-red-500' : 'border-gray-700/50 focus:border-blue-500'} rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all resize-none`}
                  placeholder="123 Main Street, Suite 100, City, State, ZIP Code"
                  rows="3"
                  disabled={isLoading}
                />
                {errors.registeredAddress && (
                  <p className="mt-1.5 text-sm text-red-400 flex items-center gap-1">
                    <span className="text-xs">⚠</span> {errors.registeredAddress}
                  </p>
                )}
              </div>

              {/* Company Mobile */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
                  <Phone className="w-4 h-4 mr-2 text-gray-400" />
                  Company Mobile Number <span className="text-red-400 ml-1">*</span>
                </label>
                <input
                  type="tel"
                  value={formData.companyMobile}
                  onChange={(e) => handleChange('companyMobile', e.target.value)}
                  className={`w-full px-4 py-3 bg-gray-900/50 border ${errors.companyMobile ? 'border-red-500/50 focus:border-red-500' : 'border-gray-700/50 focus:border-blue-500'} rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all`}
                  placeholder="+1 555-123-4567"
                  disabled={isLoading}
                />
                {errors.companyMobile && (
                  <p className="mt-1.5 text-sm text-red-400 flex items-center gap-1">
                    <span className="text-xs">⚠</span> {errors.companyMobile}
                  </p>
                )}
              </div>

              {/* Tax Number (Optional) */}
              <div>
                <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
                  <FileText className="w-4 h-4 mr-2 text-gray-400" />
                  Tax Number <span className="text-gray-500 text-xs ml-1">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={formData.taxNumber}
                  onChange={(e) => handleChange('taxNumber', e.target.value)}
                  className={`w-full px-4 py-3 bg-gray-900/50 border ${errors.taxNumber ? 'border-red-500/50 focus:border-red-500' : 'border-gray-700/50 focus:border-blue-500'} rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all`}
                  placeholder="123-45-6789 or VAT ID"
                  disabled={isLoading}
                />
                {errors.taxNumber && (
                  <p className="mt-1.5 text-sm text-red-400 flex items-center gap-1">
                    <span className="text-xs">⚠</span> {errors.taxNumber}
                  </p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white py-4 px-6 rounded-lg font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Setting up your account...</span>
                  </span>
                ) : (
                  <span>Complete Onboarding & Continue to Dashboard</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
