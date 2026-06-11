module.exports = {
  apps: [
    {
      name: 'auras-backend',
      script: 'server.js',
      cwd: './backend',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
        HOST: '0.0.0.0'
      },
      error_file: './logs/backend-error.log',
      out_file: './logs/backend-out.log',
      log_file: './logs/backend-combined.log',
      time: true,
      watch: false,
      max_memory_restart: '1G',
      restart_delay: 4000,
      listen_timeout: 10000,
      kill_timeout: 5000,
      autorestart: true,
      max_restarts: 10
    },
    {
      name: 'auras-frontend',
      script: 'npm',
      args: 'run preview -- --host 0.0.0.0 --port 5173',
      cwd: './frontend',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        VITE_API_URL: 'https://auraspay.com'
      },
      error_file: './logs/frontend-error.log',
      out_file: './logs/frontend-out.log',
      log_file: './logs/frontend-combined.log',
      time: true,
      watch: false,
      autorestart: true,
      max_restarts: 10,
      max_memory_restart: '300M'
    },
    {
      name: 'auras-landing',
      script: '/root/auraspayunified/landingpageV2/.next/standalone/landingpageV2/server.js',
      cwd: '/root/auraspayunified/landingpageV2/.next/standalone/landingpageV2',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        HOSTNAME: '0.0.0.0',
        NEXT_PUBLIC_API_URL: 'https://auraspay.com',
        OPENAI_API_KEY: 'YOUR_OPENAI_API_KEY'
      },
      error_file: './logs/landing-error.log',
      out_file: './logs/landing-out.log',
      log_file: './logs/landing-combined.log',
      time: true,
      watch: false,
      autorestart: true,
      max_restarts: 10,
      max_memory_restart: '300M'
    },
    {
      name: 'auras-wallet',
      script: 'server.js',
      cwd: './walletPage',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3002,
        HOST: '0.0.0.0'
      },
      error_file: './logs/wallet-error.log',
      out_file: './logs/wallet-out.log',
      log_file: './logs/wallet-combined.log',
      time: true,
      watch: false,
      autorestart: true,
      max_restarts: 10,
      max_memory_restart: '300M'
    }
  ]
};
