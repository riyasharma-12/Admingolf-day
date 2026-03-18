import { Router, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gench API - Developer Documentation</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: #333;
            line-height: 1.6;
            min-height: 100vh;
            padding: 20px;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 60px 40px;
            text-align: center;
        }
        
        .header h1 {
            font-size: 3em;
            margin-bottom: 10px;
            font-weight: 700;
        }
        
        .header p {
            font-size: 1.2em;
            opacity: 0.9;
        }
        
        .content {
            padding: 40px;
        }
        
        .section {
            margin-bottom: 40px;
        }
        
        .section h2 {
            color: #667eea;
            font-size: 2em;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 3px solid #667eea;
        }
        
        .section h3 {
            color: #764ba2;
            font-size: 1.5em;
            margin: 25px 0 15px 0;
        }
        
        .section p, .section li {
            font-size: 1.1em;
            margin-bottom: 10px;
            color: #555;
        }
        
        .section ul {
            margin-left: 30px;
            margin-bottom: 20px;
        }
        
        .section li {
            margin-bottom: 8px;
        }
        
        .code-block {
            background: #f8f9fa;
            border-left: 4px solid #667eea;
            padding: 20px;
            margin: 20px 0;
            border-radius: 5px;
            overflow-x: auto;
        }
        
        .code-block pre {
            font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
            font-size: 0.9em;
            line-height: 1.5;
        }
        
        .code-block code {
            color: #e83e8c;
        }
        
        .badge {
            display: inline-block;
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 0.85em;
            font-weight: 600;
            margin: 5px;
        }
        
        .badge-success {
            background: #28a745;
            color: white;
        }
        
        .badge-info {
            background: #17a2b8;
            color: white;
        }
        
        .badge-warning {
            background: #ffc107;
            color: #333;
        }
        
        .links {
            display: flex;
            gap: 15px;
            flex-wrap: wrap;
            margin-top: 30px;
        }
        
        .link-btn {
            display: inline-block;
            padding: 12px 24px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .link-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
        }
        
        .status-code {
            display: inline-block;
            padding: 3px 8px;
            background: #f0f0f0;
            border-radius: 4px;
            font-family: monospace;
            font-weight: bold;
            color: #667eea;
        }
        
        .highlight {
            background: #fff3cd;
            padding: 2px 6px;
            border-radius: 3px;
            font-weight: 600;
        }
        
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin-top: 20px;
        }
        
        .card {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 10px;
            border-left: 4px solid #667eea;
        }
        
        .card h4 {
            color: #667eea;
            margin-bottom: 10px;
        }
        
        .footer {
            background: #f8f9fa;
            padding: 30px 40px;
            text-align: center;
            color: #666;
        }
        
        @media (max-width: 768px) {
            .header h1 {
                font-size: 2em;
            }
            
            .content {
                padding: 20px;
            }
            
            .links {
                flex-direction: column;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 Gench API</h1>
            <p>Production-ready Node.js Backend with Express 5.1.0, TypeScript, and Modern Best Practices</p>
        </div>
        
        <div class="content">
            <div class="section">
                <h2>📋 API Standards & Best Practices</h2>
                
                <div class="grid">
                    <div class="card">
                        <h4>🌍 Locale Support</h4>
                        <p>All API responses support <span class="highlight">multi-language</span> messages using i18next.</p>
                        <p><strong>How to use:</strong> Add <code>?lang=en</code> or <code>?lang=es</code> to your requests, or use <code>Accept-Language</code> header.</p>
                        <p><strong>Default:</strong> English (en)</p>
                    </div>
                    
                    <div class="card">
                        <h4>📊 HTTP Status Codes</h4>
                        <p>All responses use <span class="highlight">standard HTTP status codes</span> from <code>http-status-codes</code> package.</p>
                        <p><strong>Examples:</strong></p>
                        <ul>
                            <li><span class="status-code">200</span> - Success</li>
                            <li><span class="status-code">201</span> - Created</li>
                            <li><span class="status-code">400</span> - Bad Request</li>
                            <li><span class="status-code">401</span> - Unauthorized</li>
                            <li><span class="status-code">404</span> - Not Found</li>
                            <li><span class="status-code">500</span> - Internal Server Error</li>
                        </ul>
                    </div>
                    
                    <div class="card">
                        <h4>📦 Standard Response Format</h4>
                        <p>All API responses follow a <span class="highlight">consistent structure</span>:</p>
                        <div class="code-block">
                            <pre>{
  "status": "success" | "error",
  "statusCode": 200,
  "data": { ... },
  "message": "Localized message",
  "meta": {
    "timestamp": "2025-11-18T20:44:43.254Z",
    "version": "v1",
    "language": "en"
  }
}</pre>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="section">
                <h2>🔧 Developer Guidelines</h2>
                
                <h3>1. Response Messages Must Be Localized</h3>
                <p>All API response messages use i18n keys and are automatically translated based on the request language.</p>
                <div class="code-block">
                    <pre>// ✅ Correct - Uses i18n key
ApiResponse.success(res, data, 'auth.loginSuccess', StatusCodes.OK, undefined, req);

// ❌ Incorrect - Hard-coded message
res.json({ message: 'Login successful' });</pre>
                </div>
                
                <h3>2. Use HTTP Status Codes Package</h3>
                <p>Always use constants from <code>http-status-codes</code> instead of magic numbers.</p>
                <div class="code-block">
                    <pre>// ✅ Correct
import { StatusCodes } from 'http-status-codes';
ApiResponse.error(res, 'error.message', StatusCodes.BAD_REQUEST, undefined, undefined, req);

// ❌ Incorrect
res.status(400).json({ error: 'Bad request' });</pre>
                </div>
                
                <h3>3. Request Validation with Zod</h3>
                <p>All request data is validated using Zod schemas for type safety and automatic validation.</p>
                <div class="code-block">
                    <pre>// Example validation schema
const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8),
    firstName: z.string().min(1),
    lastName: z.string().min(1)
  })
});

// Use in route
router.post('/register', validate(registerSchema), authController.register);</pre>
                </div>
                
                <h3>4. Error Handling</h3>
                <p>Use <code>AppError</code> class for operational errors with proper status codes and i18n keys.</p>
                <div class="code-block">
                    <pre>// ✅ Correct
throw new AppError(
  'User not found',
  StatusCodes.NOT_FOUND,
  'auth.userNotFound'
);

// Global error handler automatically formats response</pre>
                </div>
                
                <h3>5. Rate Limiting</h3>
                <p>Different endpoints have appropriate rate limits:</p>
                <ul>
                    <li><strong>General API:</strong> 200 requests per 15 minutes</li>
                    <li><strong>Authentication:</strong> 5 requests per 15 minutes</li>
                    <li><strong>Moderate:</strong> 20 requests per 15 minutes</li>
                </ul>
            </div>
            
            <div class="section">
                <h2>📚 API Information</h2>
                
                <div class="grid">
                    <div class="card">
                        <h4>Base URL</h4>
                        <p><code>http://localhost:4001/api/v1</code></p>
                    </div>
                    
                    <div class="card">
                        <h4>API Version</h4>
                        <p><code>v1</code> (Current)</p>
                    </div>
                    
                    <div class="card">
                        <h4>Environment</h4>
                        <p><span class="badge badge-info">${process.env.NODE_ENV || 'development'}</span></p>
                    </div>
                </div>
                
                <h3>Available Endpoints</h3>
                <ul>
                    <li><strong>POST</strong> <code>/api/v1/auth/register</code> - Register new user</li>
                    <li><strong>POST</strong> <code>/api/v1/auth/login</code> - User login</li>
                    <li><strong>POST</strong> <code>/api/v1/auth/refresh</code> - Refresh access token</li>
                    <li><strong>GET</strong> <code>/api/v1/auth/me</code> - Get current user (Protected)</li>
                    <li><strong>GET</strong> <code>/api/v1/auth/google</code> - Google OAuth login</li>
                    <li><strong>POST</strong> <code>/api/v1/auth/apple</code> - Apple OAuth login</li>
                    <li><strong>GET</strong> <code>/health</code> - Health check</li>
                </ul>
            </div>
            
            <div class="section">
                <h2>💡 Example Responses</h2>
                
                <h3>Success Response</h3>
                <div class="code-block">
                    <pre>{
  "status": "success",
  "statusCode": 200,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "token": "jwt-token",
    "refreshToken": "refresh-token"
  },
  "message": "Login successful",
  "meta": {
    "timestamp": "2025-11-18T20:44:43.254Z",
    "version": "v1",
    "language": "en"
  }
}</pre>
                </div>
                
                <h3>Error Response</h3>
                <div class="code-block">
                    <pre>{
  "status": "error",
  "statusCode": 400,
  "message": "Validation failed",
  "data": {
    "errors": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  },
  "meta": {
    "timestamp": "2025-11-18T20:44:43.254Z",
    "version": "v1",
    "language": "en"
  }
}</pre>
                </div>
            </div>
            
            <div class="links">
                <a href="/health" class="link-btn">Health Check</a>
                <a href="/api-docs" class="link-btn">Swagger Docs</a>
                <a href="/api/v1" class="link-btn">API v1 Base</a>
            </div>
        </div>
        
        <div class="footer">
            <p><strong>Gench API</strong> - Built with ❤️ for production-ready applications</p>
            <p>Express 5.1.0 | TypeScript | PostgreSQL | Socket.io</p>
        </div>
    </div>
</body>
</html>
  `;
  
  res.status(StatusCodes.OK).send(html);
});

export default router;

