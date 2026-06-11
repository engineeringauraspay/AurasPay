import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, CreditCard, ArrowRight, Home, Settings, Sparkles, Gift, Zap } from 'lucide-react';
import { authAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const ThankYouPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const { updateUser } = useAuth();

  const paymentStatus = searchParams.get('payment');
  const sessionId = searchParams.get('session_id');
  const trial = searchParams.get('trial');

  useEffect(() => {
    if (paymentStatus === 'success') {
      setIsLoading(false);
      setShowConfetti(true);

      // Show success toast
      if (trial === 'success') {
        toast.success('🎉 Welcome to your free trial! Your credits will be ready in a moment.');
      } else {
        toast.success('🎉 Payment successful! Credits are being processed.');
      }
    } else if (paymentStatus === 'cancelled') {
      setIsLoading(false);
      toast.error('Payment was cancelled.');
    }
  }, [paymentStatus, trial]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto"></div>
          <p className="mt-4 text-white text-lg font-semibold">Processing your payment...</p>
          <p className="mt-2 text-gray-300 text-sm">Please wait a moment</p>
        </div>
      </div>
    );
  }

  // Function to navigate to dashboard with refresh flag
  const goToDashboard = () => {
    // Add a flag to indicate we should refresh user data
    navigate('/dashboard', { state: { shouldRefresh: true, fromPayment: true } });
  };

  if (paymentStatus === 'cancelled') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 text-center border border-white/20">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CreditCard className="h-8 w-8 text-red-400" />
            </div>
            
            <h1 className="text-2xl font-bold text-white mb-4">
              Payment Cancelled
            </h1>
            
            <p className="text-gray-300 mb-8">
              Your payment was cancelled. No charges were made to your account.
            </p>
            
            <div className="space-y-4">
              <button
                onClick={() => navigate('/settings')}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Settings className="h-5 w-5" />
                <span>Try Again</span>
              </button>
              
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full bg-white/10 text-white py-3 px-6 rounded-lg font-medium hover:bg-white/20 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Home className="h-5 w-5" />
                <span>Go to Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-cyan-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {showConfetti && (
          <>
            {[...Array(50)].map((_, i) => (
              <div
                key={i}
                className="absolute animate-float"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `-${Math.random() * 20}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${3 + Math.random() * 4}s`
                }}
              >
                <Sparkles className={`h-${4 + Math.floor(Math.random() * 4)} w-${4 + Math.floor(Math.random() * 4)} text-cyan-400 opacity-70`} />
              </div>
            ))}
          </>
        )}
      </div>

      {/* Main Content */}
      <div className="max-w-2xl w-full z-10">
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 md:p-12 text-center border border-cyan-500/30 shadow-2xl shadow-cyan-500/20 animate-scale-in">
          {/* Success Icon with Animation */}
          <div className="relative mb-8">
            <div className="w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-green-400 to-cyan-500 rounded-full flex items-center justify-center mx-auto animate-bounce-in shadow-lg shadow-green-500/50">
              <CheckCircle className="h-16 w-16 md:h-20 md:h-20 text-white drop-shadow-lg" />
            </div>
            {/* Pulsing Rings */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-green-400/30 animate-ping"></div>
            </div>
          </div>

          {/* Thank You Message */}
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 mb-4 animate-fade-in">
              {trial === 'success' ? '🎉 Welcome to Your Free Trial!' : '✨ Payment Successful!'}
            </h1>
            <p className="text-lg md:text-xl text-gray-200 animate-fade-in-delay">
              {trial === 'success'
                ? 'Your 7-day free trial has started! Enjoy full access to all features.'
                : 'Your payment has been processed and credits have been added to your account.'}
            </p>
          </div>

          {/* Success Info */}
          <div className="bg-gradient-to-br from-cyan-900/40 to-blue-900/40 rounded-2xl p-6 mb-8 border-2 border-cyan-400/30 shadow-xl animate-slide-up">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Gift className="h-6 w-6 text-cyan-400" />
              <h3 className="text-xl font-bold text-cyan-300">What's Next?</h3>
            </div>

            <div className="space-y-3 text-center">
              <div className="flex items-center justify-center gap-2 text-gray-300">
                <CheckCircle className="h-5 w-5 text-green-400" />
                <span>{trial === 'success' ? 'Your 7-day free trial has started' : 'Your payment has been processed'}</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-gray-300">
                <Zap className="h-5 w-5 text-yellow-400" />
                <span>Credits are being activated to your account</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-gray-300">
                <CheckCircle className="h-5 w-5 text-cyan-400" />
                <span>You can start creating payment links immediately</span>
              </div>
            </div>
          </div>

          {/* Session ID */}
          {sessionId && (
            <div className="bg-white/5 rounded-xl p-4 mb-8 border border-white/10 animate-fade-in-delay-2">
              <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider">Transaction ID</p>
              <p className="text-sm text-cyan-300 font-mono break-all">
                {sessionId}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-4 animate-slide-up-delay">
            <button
              onClick={() => navigate('/create-payment')}
              className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-4 px-6 rounded-xl font-bold text-lg hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/50 flex items-center justify-center gap-3"
            >
              <Zap className="h-6 w-6" />
              <span>Create Your First Payment</span>
              <ArrowRight className="h-6 w-6" />
            </button>

            <button
              onClick={goToDashboard}
              className="w-full bg-white/10 backdrop-blur-sm text-white py-4 px-6 rounded-xl font-semibold hover:bg-white/20 transition-all duration-300 border border-white/20 hover:border-cyan-400/50 flex items-center justify-center gap-3"
            >
              <Home className="h-5 w-5" />
              <span>Go to Dashboard</span>
            </button>
          </div>

          {/* Additional Info */}
          <div className="mt-10 pt-6 border-t border-white/10 animate-fade-in-delay-3">
            <p className="text-sm text-gray-300 mb-3">
              🎁 {trial === 'success' ? 'Your trial includes full API access and all features!' : 'Thank you for choosing AURAS Pay!'}
            </p>
            <p className="text-xs text-gray-400">
              Need help?{' '}
              <button
                onClick={() => navigate('/api-docs')}
                className="text-cyan-400 hover:text-cyan-300 underline transition-colors"
              >
                View API documentation
              </button>
              {' '}or{' '}
              <button
                onClick={() => navigate('/help')}
                className="text-cyan-400 hover:text-cyan-300 underline transition-colors"
              >
                contact support
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes bounce-in {
          0% {
            opacity: 0;
            transform: scale(0);
          }
          50% {
            transform: scale(1.1);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float {
          from {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }

        .animate-scale-in {
          animation: scale-in 0.5s ease-out;
        }

        .animate-bounce-in {
          animation: bounce-in 0.6s ease-out;
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out 0.2s both;
        }

        .animate-fade-in-delay {
          animation: fade-in 0.8s ease-out 0.4s both;
        }

        .animate-fade-in-delay-2 {
          animation: fade-in 0.8s ease-out 0.6s both;
        }

        .animate-fade-in-delay-3 {
          animation: fade-in 0.8s ease-out 0.8s both;
        }

        .animate-slide-up {
          animation: slide-up 0.8s ease-out 0.5s both;
        }

        .animate-slide-up-delay {
          animation: slide-up 0.8s ease-out 0.7s both;
        }

        .animate-float {
          animation: float linear infinite;
        }
      `}</style>
    </div>
  );
};

export default ThankYouPage;
