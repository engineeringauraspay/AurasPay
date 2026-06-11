import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { Mail, CheckCircle } from 'lucide-react';
import paylogo from '../assets/paylogo.png';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const schema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required'),
});

export default function ForgotPasswordPage() {
  const [emailSent, setEmailSent] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/forgot-password`, {
        email: data.email,
      });

      if (response.data.success) {
        setSubmittedEmail(data.email);
        setEmailSent(true);
        toast.success('Password reset email sent!');
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      // Always show success message for security (don't reveal if email exists)
      setSubmittedEmail(data.email);
      setEmailSent(true);
      toast.success('If an account exists, a password reset email has been sent.');
    }
  };

  if (emailSent) {
    return (
      <div className="min-h-screen bg-gradient-dark relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-1/3 left-1/3 w-72 h-72 bg-gradient-to-r from-accent-primary/15 to-accent-secondary/15 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-gradient-to-r from-accent-secondary/10 to-accent-primary/10 rounded-full blur-3xl animate-pulse delay-1500"></div>
        </div>

        <div className="relative z-10 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-md w-full space-y-8">
            {/* Header */}
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <img
                  src={paylogo}
                  alt="AURAS Pay"
                  className="h-32 w-auto"
                />
              </div>
            </div>

            {/* Success Card */}
            <div className="card-gradient backdrop-blur-sm text-center">
              <div className="flex justify-center mb-6">
                <div className="rounded-full bg-green-500/20 p-4">
                  <CheckCircle className="h-16 w-16 text-green-400" />
                </div>
              </div>

              <h2 className="text-3xl font-bold text-white mb-4">
                Check Your Email
              </h2>

              <div className="space-y-4 mb-8">
                <p className="text-gray-300 text-lg">
                  We've sent a password reset link to:
                </p>
                <div className="glass-effect rounded-xl p-4">
                  <div className="flex items-center justify-center gap-2">
                    <Mail className="h-5 w-5 text-cyan-400" />
                    <p className="text-cyan-400 font-semibold">{submittedEmail}</p>
                  </div>
                </div>
                <p className="text-gray-400">
                  Click the link in your email to reset your password. The link will expire in 1 hour.
                </p>
              </div>

              {/* Important Notice */}
              <div className="glass-effect rounded-xl p-4 mb-6 border border-yellow-500/30">
                <p className="text-yellow-400 text-sm font-medium mb-2">Important:</p>
                <p className="text-gray-300 text-sm">
                  If you don't see the email, please check your spam or junk folder.
                </p>
              </div>

              {/* Actions */}
              <div className="space-y-4">
                <Link
                  to="/login"
                  className="btn-primary w-full text-lg font-semibold shadow-accent block text-center"
                >
                  Back to Login
                </Link>
                <button
                  onClick={() => setEmailSent(false)}
                  className="text-gray-400 hover:text-gray-300 transition-colors text-sm"
                >
                  Try a different email
                </button>
              </div>
            </div>

            {/* Support Info */}
            <div className="text-center">
              <p className="text-gray-500 text-sm">
                Need help? Contact us at{' '}
                <a href="mailto:support@auraspay.com" className="text-cyan-400 hover:text-cyan-300 transition-colors">
                  support@auraspay.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dark relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-accent-primary/20 to-accent-secondary/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-accent-secondary/10 to-accent-primary/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* Header */}
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <img
                src={paylogo}
                alt="AURAS Pay"
                className="h-16 w-auto"
              />
            </div>
            <h2 className="text-4xl font-bold text-white mb-2">
              Forgot Password
            </h2>
            <p className="text-xl text-cyan-400 gradient-text font-semibold mb-4">
              Reset your AURAS Pay password
            </p>
            <p className="text-gray-400">
              Enter your email and we'll send you a reset link
            </p>
          </div>

          {/* Form Card */}
          <div className="card-gradient backdrop-blur-sm">
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                  Email address
                </label>
                <input
                  {...register('email')}
                  type="email"
                  autoComplete="email"
                  className={`input ${errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Enter your email"
                />
                {errors.email && (
                  <p className="mt-2 text-sm text-red-400">{errors.email.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full text-lg font-semibold shadow-accent"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Sending...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <Mail className="h-5 w-5" />
                    <span>Send Reset Link</span>
                  </div>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-8 text-center space-y-4">
              <p className="text-gray-400 text-sm">
                Remember your password?{' '}
                <Link to="/login" className="text-cyan-400 hover:text-cyan-300 transition-colors font-medium">
                  Sign in here
                </Link>
              </p>
              <p className="text-gray-400 text-sm">
                Don't have an account?{' '}
                <Link to="/register" className="text-cyan-400 hover:text-cyan-300 transition-colors font-medium">
                  Create one now
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
