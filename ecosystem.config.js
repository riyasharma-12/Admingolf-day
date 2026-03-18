module.exports = {
  apps: [
    {
      name: 'zen-research-api',
      script: './dist/server.js',
      cwd: '/Users/ayra/Documents/zen-research/backend',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
      },
      // PORT will be read from .env file or environment variable
      // Default is 4001 (set in server.ts)
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      log_file: './logs/pm2-combined.log',
      time: true,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      min_uptime: '10s',
      max_restarts: 10,
    },
    {
      name: 'zen-research-frontend',
      script: 'npm',
      args: 'run dev',
      cwd: '/Users/ayra/Documents/zen-research/frontend',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
      },
      error_file: '/Users/ayra/Documents/zen-research/frontend/logs/pm2-error.log',
      out_file: '/Users/ayra/Documents/zen-research/frontend/logs/pm2-out.log',
      log_file: '/Users/ayra/Documents/zen-research/frontend/logs/pm2-combined.log',
      time: true,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      min_uptime: '10s',
      max_restarts: 10,
    },
  ],
};
