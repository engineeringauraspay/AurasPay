import { useEffect, useState, useRef } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, Mail, Key } from 'lucide-react';
import toast from 'react-hot-toast';
import paylogo from '../assets/paylogo.png';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [verificationState, setVerificationState] = useState('idle'); // 'idle', 'verifying', 'success', 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [activeTab, setActiveTab] = useState('code'); // 'code' or 'link'
  const [codeDigits, setCodeDigits] = useState(['', '', '', '', '', '']);
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attemptsRemaining, setAttemptsRemaining] = useState(null);
  const inputRefs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];
  const token = searchParams.get('token');

  // Auto-verify if token is present in URL
  useEffect(() => {
    if (token) {
      setActiveTab('link');
      verifyWithToken(token);
    }
  }, [token]);

  const verifyWithToken = async (verificationToken) => {
    setVerificationState('verifying');
    setErrorMessage('');

    try {
      const response = await axios.post(`${API_URL}/api/auth/verify-email`, {
        token: verificationToken
      });

      if (response.data.success) {
        setVerificationState('success');
        toast.success('Email verified successfully!');

        // Store token and redirect to dashboard
        if (response.data.data?.token) {
          localStorage.setItem('token', response.data.data.token);
          setTimeout(() => {
            navigate('/dashboard');
          }, 2000);
        } else {
          setTimeout(() => {
            navigate('/login');
          }, 3000);
        }
      } else {
        setVerificationState('error');
        setErrorMessage(response.data.error || 'Verification failed');
      }
    } catch (error) {
      console.error('Verification error:', error);
      setVerificationState('error');
      const errorData = error.response?.data;

      if (errorData?.expired) {
        setErrorMessage('This verification link has expired. Please request a new one by logging in.');
      } else if (errorData?.alreadyVerified) {
        setErrorMessage('This email is already verified. You can login now.');
      } else {
        setErrorMessage(
          errorData?.error ||
          'Failed to verify email. The link may have expired or is invalid.'
        );
      }
      toast.error('Email verification failed');
    }
  };

  const verifyWithCode = async (e) => {
    e.preventDefault();

    const code = codeDigits.join('');
    if (code.length !== 6) {
      toast.error('Please enter all 6 digits');
      return;
    }

    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setIsSubmitting(true);
    setVerificationState('verifying');
    setErrorMessage('');

    try {
      const response = await axios.post(`${API_URL}/api/auth/verify-email`, {
        code,
        email: email.toLowerCase()
      });

      if (response.data.success) {
        setVerificationState('success');
        toast.success('Email verified successfully!');

        // Store token and redirect to dashboard
        if (response.data.data?.token) {
          localStorage.setItem('token', response.data.data.token);
          setTimeout(() => {
            navigate('/dashboard');
          }, 2000);
        } else {
          setTimeout(() => {
            navigate('/login');
          }, 3000);
        }
      } else {
        setVerificationState('error');
        setErrorMessage(response.data.error || 'Verification failed');
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error('Verification error:', error);
      setVerificationState('error');
      setIsSubmitting(false);

      const errorData = error.response?.data;

      if (errorData?.rateLimited) {
        const resetAt = new Date(errorData.resetAt);
        const minutes = Math.ceil((resetAt - Date.now()) / 60000);
        setErrorMessage(`Too many attempts. Please try again in ${minutes} minute${minutes !== 1 ? 's' : ''}.`);
      } else if (errorData?.expired) {
        setErrorMessage('This verification code has expired. Please request a new one by logging in.');
      } else if (errorData?.alreadyVerified) {
        setErrorMessage('This email is already verified. You can login now.');
      } else {
        setErrorMessage(errorData?.error || 'Invalid verification code or email');
        if (errorData?.attemptsRemaining !== undefined) {
          setAttemptsRemaining(errorData.attemptsRemaining);
        }
      }
      toast.error('Email verification failed');
    }
  };

  const handleCodeInput = (index, value) => {
    // Only allow numeric input
    const numericValue = value.replace(/[^0-9]/g, '');

    if (numericValue.length > 1) {
      // Handle paste
      const digits = numericValue.slice(0, 6).split('');
      const newCodeDigits = [...codeDigits];
      digits.forEach((digit, i) => {
        if (index + i < 6) {
          newCodeDigits[index + i] = digit;
        }
      });
      setCodeDigits(newCodeDigits);

      // Focus last filled input or next empty
      const nextIndex = Math.min(index + digits.length, 5);
      inputRefs[nextIndex].current?.focus();
    } else {
      // Single digit input
      const newCodeDigits = [...codeDigits];
      newCodeDigits[index] = numericValue;
      setCodeDigits(newCodeDigits);

      // Auto-focus next input
      if (numericValue && index < 5) {
        inputRefs[index + 1].current?.focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !codeDigits[index] && index > 0) {
      // Move to previous input on backspace if current is empty
      inputRefs[index - 1].current?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs[index - 1].current?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '');
    const digits = pastedData.slice(0, 6).split('');
    const newCodeDigits = [...codeDigits];

    digits.forEach((digit, i) => {
      newCodeDigits[i] = digit;
    });

    setCodeDigits(newCodeDigits);

    // Focus last input or next empty
    const nextIndex = Math.min(digits.length, 5);
    inputRefs[nextIndex].current?.focus();
  };

  if (verificationState === 'success') {
    return (
      <div className="min-h-screen bg-gradient-dark relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/3 left-1/3 w-72 h-72 bg-gradient-to-r from-accent-primary/15 to-accent-secondary/15 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-gradient-to-r from-accent-secondary/10 to-accent-primary/10 rounded-full blur-3xl animate-pulse delay-1500"></div>
        </div>

        <div className="relative z-10 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-md w-full space-y-8">
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <img src={paylogo} alt="AURAS Pay" className="h-32 w-auto" />
              </div>
            </div>

            <div className="card-gradient backdrop-blur-sm text-center">
              <div className="flex justify-center mb-6">
                <div className="rounded-full bg-green-500/20 p-4">
                  <CheckCircle className="h-16 w-16 text-green-400" />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">Email Verified!</h2>
              <div className="space-y-4 mb-8">
                <p className="text-gray-300 text-lg">
                  Your email has been successfully verified.
                </p>
                <p className="text-gray-400">
                  You can now access your AURAS Pay account and start accepting crypto payments.
                </p>
              </div>

              <div className="glass-effect rounded-xl p-4 mb-6">
                <p className="text-cyan-400 text-sm">
                  Redirecting to dashboard in 2 seconds...
                </p>
              </div>

              <Link
                to="/dashboard"
                className="btn-primary w-full text-lg font-semibold shadow-accent block text-center"
              >
                Go to Dashboard Now
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (verificationState === 'error' && token) {
    return (
      <div className="min-h-screen bg-gradient-dark relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/3 left-1/3 w-72 h-72 bg-gradient-to-r from-accent-primary/15 to-accent-secondary/15 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-gradient-to-r from-accent-secondary/10 to-accent-primary/10 rounded-full blur-3xl animate-pulse delay-1500"></div>
        </div>

        <div className="relative z-10 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-md w-full space-y-8">
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <img src={paylogo} alt="AURAS Pay" className="h-32 w-auto" />
              </div>
            </div>

            <div className="card-gradient backdrop-blur-sm text-center">
              <div className="flex justify-center mb-6">
                <div className="rounded-full bg-red-500/20 p-4">
                  <XCircle className="h-16 w-16 text-red-400" />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">Verification Failed</h2>
              <div className="space-y-4 mb-8">
                <p className="text-gray-300 text-lg">We couldn't verify your email address.</p>
                <div className="glass-effect rounded-xl p-4 border border-red-500/30">
                  <p className="text-red-400 text-sm">{errorMessage}</p>
                </div>
                <p className="text-gray-400 text-sm">
                  The verification link may have expired or is invalid.
                </p>
              </div>

              <div className="space-y-4">
                <Link
                  to="/login"
                  className="btn-primary w-full text-lg font-semibold shadow-accent block text-center"
                >
                  Go to Login
                </Link>
                <p className="text-gray-400 text-sm">
                  Need a new verification link? Sign in and we'll send you a new one.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dark relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/3 left-1/3 w-72 h-72 bg-gradient-to-r from-accent-primary/15 to-accent-secondary/15 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-gradient-to-r from-accent-secondary/10 to-accent-primary/10 rounded-full blur-3xl animate-pulse delay-1500"></div>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <img src={paylogo} alt="AURAS Pay" className="h-32 w-auto" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Verify Your Email</h2>
            <p className="text-gray-400">
              Enter the 6-digit code sent to your email or click the verification link
            </p>
          </div>

          <div className="card-gradient backdrop-blur-sm">
            {/* Tab Navigation */}
            <div className="flex gap-2 mb-6 bg-gray-800/50 rounded-lg p-1">
              <button
                onClick={() => setActiveTab('code')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md font-medium transition-all ${
                  activeTab === 'code'
                    ? 'bg-gradient-to-r from-accent-primary to-accent-secondary text-white shadow-lg'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Key className="h-4 w-4" />
                Enter Code
              </button>
              <button
                onClick={() => setActiveTab('link')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-md font-medium transition-all ${
                  activeTab === 'link'
                    ? 'bg-gradient-to-r from-accent-primary to-accent-secondary text-white shadow-lg'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Mail className="h-4 w-4" />
                Email Link
              </button>
            </div>

            {/* Code Entry Tab */}
            {activeTab === 'code' && (
              <form onSubmit={verifyWithCode} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/50 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3 text-center">
                    Verification Code
                  </label>
                  <div className="flex gap-2 justify-center">
                    {codeDigits.map((digit, index) => (
                      <input
                        key={index}
                        ref={inputRefs[index]}
                        type="text"
                        inputMode="numeric"
                        maxLength="1"
                        value={digit}
                        onChange={(e) => handleCodeInput(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        onPaste={handlePaste}
                        className="w-12 h-14 text-center text-2xl font-bold bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/50 transition-all"
                      />
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 text-center mt-2">
                    Enter the 6-digit code from your email
                  </p>
                </div>

                {errorMessage && (
                  <div className="glass-effect rounded-xl p-4 border border-red-500/30">
                    <p className="text-red-400 text-sm text-center">{errorMessage}</p>
                    {attemptsRemaining !== null && attemptsRemaining > 0 && (
                      <p className="text-yellow-400 text-xs text-center mt-1">
                        {attemptsRemaining} attempt{attemptsRemaining !== 1 ? 's' : ''} remaining
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting || verificationState === 'verifying'}
                  className="btn-primary w-full text-lg font-semibold shadow-accent flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting || verificationState === 'verifying' ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Verify Email'
                  )}
                </button>
              </form>
            )}

            {/* Email Link Tab */}
            {activeTab === 'link' && (
              <div className="text-center space-y-4">
                {verificationState === 'verifying' && (
                  <>
                    <div className="flex justify-center mb-6">
                      <div className="rounded-full bg-blue-500/20 p-4">
                        <Loader2 className="h-16 w-16 text-blue-400 animate-spin" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white">Verifying Your Email</h3>
                    <p className="text-gray-300">Please wait while we verify your email address...</p>
                  </>
                )}

                {verificationState === 'idle' && (
                  <>
                    <div className="flex justify-center mb-6">
                      <div className="rounded-full bg-blue-500/20 p-4">
                        <Mail className="h-16 w-16 text-blue-400" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Check Your Email</h3>
                    <p className="text-gray-300">
                      Click the verification link in the email we sent you to instantly verify your account.
                    </p>
                    <div className="glass-effect rounded-xl p-4 mt-6">
                      <p className="text-sm text-gray-400">
                        Can't find the email? Check your spam folder or use the code entry method instead.
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Additional Info */}
          <div className="text-center space-y-4">
            <p className="text-gray-500 text-sm">
              Didn't receive the email?{' '}
              <Link to="/login" className="text-cyan-400 hover:text-cyan-300 transition-colors">
                Request a new one
              </Link>
            </p>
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
