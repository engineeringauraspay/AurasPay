import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import ReCAPTCHA from 'react-google-recaptcha';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Eye, EyeOff, Mail, Lock, ArrowRight, Home, Shield, Zap, CheckCircle2, Loader2 } from 'lucide-react';
import paylogo from '../assets/paylogo.png';
import GoogleLoginButton from '../components/GoogleLoginButton';
import FacebookLoginButton from '../components/FacebookLoginButton';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const schema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string()
    .min(8, 'Password must be at least 8 characters')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one lowercase letter, one uppercase letter, and one number'
    )
    .required('Password is required'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password'), null], 'Passwords must match')
    .required('Confirm password is required'),
  acceptTerms: yup.boolean()
    .oneOf([true], 'You must accept the Terms of Use and Privacy Policy')
    .required('You must accept the Terms of Use and Privacy Policy'),
});

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [codeDigits, setCodeDigits] = useState(['', '', '', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [attemptsRemaining, setAttemptsRemaining] = useState(null);
  const codeRefs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];
  const { register: registerUser, googleAuth, facebookAuth, isAuthenticated, isLoading, user } = useAuth();
  const navigate = useNavigate();
  const recaptchaRef = useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (isAuthenticated && user) {
      // Check if user has completed onboarding
      if (!user.onboardingCompleted) {
        navigate('/onboarding', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleCodeInput = (index, value) => {
    const numeric = value.replace(/[^0-9]/g, '');
    if (numeric.length > 1) {
      // Handle paste
      const digits = numeric.slice(0, 6).split('');
      const next = [...codeDigits];
      digits.forEach((d, i) => { if (index + i < 6) next[index + i] = d; });
      setCodeDigits(next);
      const focusIdx = Math.min(index + digits.length, 5);
      codeRefs[focusIdx].current?.focus();
    } else {
      const next = [...codeDigits];
      next[index] = numeric;
      setCodeDigits(next);
      if (numeric && index < 5) codeRefs[index + 1].current?.focus();
    }
  };

  const handleCodeKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !codeDigits[index] && index > 0) {
      codeRefs[index - 1].current?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      codeRefs[index - 1].current?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      codeRefs[index + 1].current?.focus();
    }
  };

  const handleCodePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6);
    const next = [...codeDigits];
    pasted.split('').forEach((d, i) => { next[i] = d; });
    setCodeDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    codeRefs[focusIdx].current?.focus();
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    const code = codeDigits.join('');
    if (code.length !== 6) {
      toast.error('Please enter all 6 digits');
      return;
    }
    setIsVerifying(true);
    setVerifyError('');
    try {
      const response = await axios.post(`${API_URL}/api/auth/verify-email`, {
        code,
        email: registeredEmail.toLowerCase()
      });
      if (response.data.success) {
        if (response.data.data?.token) {
          localStorage.setItem('token', response.data.data.token);
        }
        toast.success('Email verified! Welcome to AURAS Pay.');
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      setIsVerifying(false);
      const data = error.response?.data;
      if (data?.rateLimited) {
        const mins = Math.ceil((new Date(data.resetAt) - Date.now()) / 60000);
        setVerifyError(`Too many attempts. Try again in ${mins} minute${mins !== 1 ? 's' : ''}.`);
      } else if (data?.expired) {
        setVerifyError('Code expired. Please request a new verification email.');
      } else {
        setVerifyError(data?.error || 'Invalid code. Please try again.');
        if (data?.attemptsRemaining !== undefined) setAttemptsRemaining(data.attemptsRemaining);
      }
    }
  };

  const onSubmit = async (data) => {
    try {
      // Get reCAPTCHA token
      const recaptchaToken = recaptchaRef.current?.getValue();

      if (!recaptchaToken) {
        toast.error('Please complete the reCAPTCHA verification');
        return;
      }

      const result = await registerUser(data.email, data.password, recaptchaToken);

      // Check if email verification is required
      if (result.data && result.data.requiresEmailVerification) {
        setRegisteredEmail(data.email);
        setRegistrationSuccess(true);
        toast.success('Account created! Please check your email to verify.');
      } else {
        // Google OAuth or legacy flow - auto login
        toast.success('Account created successfully! Welcome to AURAS Pay!');
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      // Reset reCAPTCHA on error
      recaptchaRef.current?.reset();

      console.error('Registration error:', error);
      if (error.response?.data?.details) {
        // Show specific validation errors
        error.response.data.details.forEach(detail => {
          toast.error(detail.msg);
        });
      } else {
        toast.error(error.response?.data?.error || 'Failed to create account');
      }
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      await googleAuth(credentialResponse.credential);
      toast.success('Account created successfully! Welcome to AURAS Pay!');
    } catch (error) {
      console.error('Google sign-up error:', error);
      toast.error(error.response?.data?.error || 'Failed to sign up with Google');
    }
  };

  const handleGoogleError = () => {
    toast.error('Google Sign-Up was unsuccessful. Please try again.');
  };

  const handleFacebookSuccess = async (response) => {
    try {
      await facebookAuth(response.accessToken, response.userID);
      toast.success('Account created successfully! Welcome to AURAS Pay!');
    } catch (error) {
      console.error('Facebook sign-up error:', error);
      toast.error(error.response?.data?.error || 'Failed to sign up with Facebook');
    }
  };

  const handleFacebookError = (error) => {
    if (error !== 'Facebook login cancelled or failed') {
      toast.error('Facebook Sign-Up was unsuccessful. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-dark">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Show inline code verification after registration
  if (registrationSuccess) {
    return (
      <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(to bottom right, #000072, #000000)' }}>
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>

        <div className="relative z-10 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <img src={paylogo} alt="AURAS Pay" className="h-20 w-auto mx-auto mb-6" />
            </div>

            <div className="bg-gray-800/50 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-700/50 p-8">
              {/* Header */}
              <div className="text-center mb-6">
                <div className="flex justify-center mb-4">
                  <div className="rounded-full bg-cyan-500/20 p-3 border-2 border-cyan-500/30">
                    <Mail className="h-10 w-10 text-cyan-400" />
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Check your email</h2>
                <p className="text-gray-400 text-sm">
                  We sent a 6-digit code to
                </p>
                <p className="text-cyan-400 font-semibold mt-1 break-all">{registeredEmail}</p>
              </div>

              {/* Code Entry Form */}
              <form onSubmit={handleVerifyCode} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3 text-center">
                    Enter verification code
                  </label>
                  <div className="flex gap-2 justify-center">
                    {codeDigits.map((digit, index) => (
                      <input
                        key={index}
                        ref={codeRefs[index]}
                        type="text"
                        inputMode="numeric"
                        maxLength="6"
                        value={digit}
                        onChange={(e) => handleCodeInput(index, e.target.value)}
                        onKeyDown={(e) => handleCodeKeyDown(index, e)}
                        onPaste={handleCodePaste}
                        className="w-11 h-14 text-center text-2xl font-bold bg-gray-900/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/30 transition-all"
                      />
                    ))}
                  </div>
                </div>

                {verifyError && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-center">
                    <p className="text-red-400 text-sm">{verifyError}</p>
                    {attemptsRemaining !== null && attemptsRemaining > 0 && (
                      <p className="text-yellow-400 text-xs mt-1">{attemptsRemaining} attempt{attemptsRemaining !== 1 ? 's' : ''} remaining</p>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isVerifying || codeDigits.join('').length !== 6}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold py-4 px-6 rounded-xl hover:from-cyan-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg flex items-center justify-center gap-2"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      Verify Email
                      <ArrowRight className="h-5 w-5" />
                    </>
                  )}
                </button>
              </form>

              {/* Footer hints */}
              <div className="mt-6 space-y-3 text-center">
                <p className="text-gray-500 text-xs">
                  Didn't receive the code? Check your spam folder or{' '}
                  <button
                    type="button"
                    onClick={() => { setRegistrationSuccess(false); setCodeDigits(['','','','','','']); setVerifyError(''); }}
                    className="text-cyan-400 hover:text-cyan-300 transition-colors underline"
                  >
                    go back
                  </button>
                </p>
                <p className="text-gray-500 text-xs">
                  You can also click the link in the email to verify automatically.
                </p>
              </div>
            </div>

            <div className="text-center mt-6">
              <p className="text-gray-500 text-sm">
                Need help?{' '}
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
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(to bottom right, #000072, #000000)' }}>
      {/* Modern animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          {/* Logo & Header */}
          <div className="text-center mb-8">
            <a
              href="https://auraspay.com"
              className="inline-block"
            >
              <img
                src={paylogo}
                alt="AURAS Pay"
                className="h-20 w-auto mx-auto mb-8 hover:scale-105 transition-transform duration-300"
              />
            </a>
            <h1 className="text-4xl font-bold text-white mb-3">
              Create Your Account
            </h1>
            <p className="text-gray-400 text-lg">
              Start accepting crypto payments today
            </p>
          </div>

          {/* Benefits Banner */}
          <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 backdrop-blur-sm rounded-2xl border border-cyan-500/20 p-4 mb-6">
            <div className="flex items-center justify-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-cyan-400" />
                <span className="text-gray-300">5 Free Credits to Test</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-cyan-400" />
                <span className="text-gray-300">Secure</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                <span className="text-gray-300">No Card</span>
              </div>
            </div>
          </div>

          {/* Main Card */}
          <div className="bg-gray-800/50 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-700/50 p-8 mb-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    {...register('email')}
                    type="email"
                    autoComplete="email"
                    className={`w-full pl-12 pr-4 py-3.5 bg-gray-900/50 border ${
                      errors.email ? 'border-red-500 focus:border-red-400' : 'border-gray-700 focus:border-cyan-500'
                    } rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200`}
                    placeholder="you@example.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-2 text-sm text-red-400 flex items-center">
                    <span className="mr-1">⚠</span> {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={`w-full pl-12 pr-12 py-3.5 bg-gray-900/50 border ${
                      errors.password ? 'border-red-500 focus:border-red-400' : 'border-gray-700 focus:border-cyan-500'
                    } rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200`}
                    placeholder="Create a strong password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-2 text-sm text-red-400 flex items-center">
                    <span className="mr-1">⚠</span> {errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password Field */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    {...register('confirmPassword')}
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={`w-full pl-12 pr-12 py-3.5 bg-gray-900/50 border ${
                      errors.confirmPassword ? 'border-red-500 focus:border-red-400' : 'border-gray-700 focus:border-cyan-500'
                    } rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200`}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-2 text-sm text-red-400 flex items-center">
                    <span className="mr-1">⚠</span> {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* Password Requirements */}
              <div className="bg-gray-900/30 border border-gray-700/50 rounded-xl p-4">
                <p className="text-xs font-medium text-gray-400 mb-2">Password must contain:</p>
                <ul className="text-xs text-gray-500 space-y-1">
                  <li className="flex items-center"><span className="mr-2">✓</span>At least 8 characters</li>
                  <li className="flex items-center"><span className="mr-2">✓</span>One uppercase letter (A-Z)</li>
                  <li className="flex items-center"><span className="mr-2">✓</span>One lowercase letter (a-z)</li>
                  <li className="flex items-center"><span className="mr-2">✓</span>One number (0-9)</li>
                </ul>
              </div>

              {/* Terms Checkbox */}
              <div>
                <div className="flex items-start">
                  <div className="flex items-center h-5 mt-0.5">
                    <input
                      {...register('acceptTerms')}
                      type="checkbox"
                      className={`h-4 w-4 rounded border-gray-600 bg-gray-700 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-gray-900 cursor-pointer ${
                        errors.acceptTerms ? 'border-red-500' : ''
                      }`}
                    />
                  </div>
                  <div className="ml-3">
                    <label htmlFor="acceptTerms" className="text-sm text-gray-300">
                      I agree to the{' '}
                      <a
                        href="https://auraspay.com/terms-of-use"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 transition-colors underline"
                      >
                        Terms of Use
                      </a>
                      {' '}and{' '}
                      <a
                        href="https://auraspay.com/privacy-policy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 transition-colors underline"
                      >
                        Privacy Policy
                      </a>
                    </label>
                  </div>
                </div>
                {errors.acceptTerms && (
                  <p className="mt-2 text-sm text-red-400 flex items-center">
                    <span className="mr-1">⚠</span> {errors.acceptTerms.message}
                  </p>
                )}
              </div>

              {/* reCAPTCHA */}
              <div className="flex justify-center py-2">
                <ReCAPTCHA
                  ref={recaptchaRef}
                  sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                  theme="dark"
                />
              </div>

              {/* Create Account Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold py-4 px-6 rounded-xl hover:from-cyan-600 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-cyan-500/25 transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Creating account...</span>
                  </div>
                ) : (
                  <span>Create Account</span>
                )}
              </button>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-700"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-gray-800/50 text-gray-400">Or continue with</span>
                </div>
              </div>

              {/* Google Sign-Up Button */}
              <div>
                <GoogleLoginButton
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  text="Sign up with Google"
                />
              </div>

              {/* Facebook Sign-Up Button */}
              <div className="mb-3">
                <FacebookLoginButton
                  onSuccess={handleFacebookSuccess}
                  onError={handleFacebookError}
                  text="Sign up with Facebook"
                />
              </div>
            </form>
          </div>

          {/* Back to Home Link */}
          <div className="text-center mb-4">
            <a
              href="https://auraspay.com"
              className="text-sm text-gray-400 hover:text-cyan-400 transition-colors inline-flex items-center group"
            >
              <Home className="h-4 w-4 mr-1 group-hover:-translate-x-1 transition-transform" />
              Back to home
            </a>
          </div>

          {/* Sign In Link */}
          <div className="text-center">
            <p className="text-gray-400">
              Already have an account?{' '}
              <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
