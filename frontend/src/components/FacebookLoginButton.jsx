import { useEffect } from 'react';

export default function FacebookLoginButton({ onSuccess, onError, text = 'Continue with Facebook' }) {
  useEffect(() => {
    // Load Facebook SDK
    if (!window.FB) {
      // Load the SDK asynchronously
      (function(d, s, id) {
        var js, fjs = d.getElementsByTagName(s)[0];
        if (d.getElementById(id)) return;
        js = d.createElement(s); js.id = id;
        js.src = "https://connect.facebook.net/en_US/sdk.js";
        fjs.parentNode.insertBefore(js, fjs);
      }(document, 'script', 'facebook-jssdk'));

      // Initialize when SDK loads
      window.fbAsyncInit = function() {
        window.FB.init({
          appId: import.meta.env.VITE_FACEBOOK_APP_ID,
          cookie: true,
          xfbml: true,
          version: 'v18.0'
        });
      };
    } else if (window.FB) {
      // SDK already loaded, just ensure it's initialized
      window.FB.init({
        appId: import.meta.env.VITE_FACEBOOK_APP_ID,
        cookie: true,
        xfbml: true,
        version: 'v18.0'
      });
    }
  }, []);

  const handleClick = () => {
    if (!window.FB) {
      onError && onError('Facebook SDK not loaded');
      return;
    }

    window.FB.login(function(response) {
      if (response.authResponse) {
        const { accessToken, userID } = response.authResponse;

        // Get user info
        window.FB.api('/me', { fields: 'id,name,email,picture' }, function(userInfo) {
          onSuccess({
            accessToken,
            userID,
            ...userInfo
          });
        });
      } else {
        onError && onError('Facebook login cancelled or failed');
      }
    }, { scope: 'public_profile,email' });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="w-full bg-white hover:bg-gray-50 text-gray-800 font-semibold py-4 px-6 rounded-xl border border-gray-300 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400/50 transition-all duration-200 shadow-sm hover:shadow transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3"
      style={{ height: '56px' }}
    >
      {/* Facebook Icon SVG */}
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="10" r="10" fill="#1877F2"/>
        <path d="M13.75 12.5L14.125 10H11.875V8.4375C11.875 7.74375 12.2188 7.1875 13.2188 7.1875H14.25V5.03125C14.25 5.03125 13.3438 4.875 12.4375 4.875C10.625 4.875 9.375 6.09375 9.375 8.125V10H7.125V12.5H9.375V18.4375C9.875 18.5312 10.375 18.5625 10.875 18.5625C11.375 18.5625 11.875 18.5312 12.375 18.4375V12.5H13.75Z" fill="white"/>
      </svg>

      <span className="text-base">{text}</span>
    </button>
  );
}
