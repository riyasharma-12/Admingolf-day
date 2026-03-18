import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import i18next from '@/utils/i18n';

export interface StandardResponse<T = any> {
  status: 'success' | 'error';
  statusCode: number;
  data?: T;
  message?: string;
  meta?: {
    timestamp?: string;
    version?: string;
    language?: string;
    [key: string]: any;
  };
}

export class ApiResponse {
  /**
   * Default English messages fallback
   */
  private static readonly DEFAULT_MESSAGES: Record<string, string> = {
    'api.errors.tooManyAuthAttempts': 'Too many authentication attempts, please try again later',
    'api.errors.tooManyRequests': 'Too many requests, please try again later',
    'api.errors.validationFailed': 'Validation failed',
    'api.errors.versionNotSupported': 'API version is not supported',
    'api.responses.created': 'Resource created successfully',
    'api.responses.noContent': 'No content',
    'api.responses.operationSuccessful': 'Operation successful',
    'api.responses.serverHealthy': 'Server is healthy',
    'error.generic': 'An error occurred',
    'error.notFound': 'Resource not found',
    'error.unauthorized': 'Unauthorized access',
    'error.validation': 'Validation error',
    'error.internalServer': 'Internal server error',
    'auth.registerSuccess': 'User registered successfully',
    'otp.sent': 'OTP has been sent successfully',
    'auth.loginSuccess': 'Login successful',
    'auth.logoutSuccess': 'Logout successful',
    'auth.invalidCredentials': 'Invalid email or password',
    'auth.userExists': 'User with this Mobile number already exists',
    'auth.userNotFound': 'User not found',
    'auth.authenticationRequired': 'Authentication required',
    'auth.invalidToken': 'Invalid or expired token',
    'auth.tokenRefreshed': 'Token refreshed successfully',
    'auth.userRetrieved': 'User retrieved successfully',
    'auth.authenticationFailed': 'Authentication failed',
    'auth.profileRetrieved': 'Profile retrieved successfully',
    'auth.profileUpdated': 'Profile updated successfully',
    'auth.emailVerified': 'Email verified successfully',
    'auth.emailAlreadyVerified': 'Email already verified',
    'auth.emailRequired': 'Email is required',
    'auth.otpResent': 'OTP resent successfully',
    'auth.tokenNotFound': 'Verification token not found. Please request a new OTP.',
    'auth.invalidOTP': 'Invalid OTP',
    'auth.otpExpired': 'OTP has expired. Please request a new one.',
    'auth.verificationFailed': 'Failed to verify email',
    'auth.resendOTPFailed': 'Failed to resend OTP',
    'auth.verifyOtpSuccess': 'Mobile number verified successfully',
    'auth.passwordChanged': 'Password changed successfully',
    'auth.invalidPassword': 'password is incorrect',
    'auth.samePassword': 'New password must be different from current password',
    'auth.unauthorized': 'Authentication required',
    'auth.emailSendFailed': 'Failed to send email. Please check your email configuration or try again later.',
    'auth.forgotPasswordFailed': 'Failed to process forgot password request. Please try again later.',
    'auth.forgotPasswordSuccess': 'Password reset OTP has been sent to your email.',
    'auth.passwordResetSuccess': 'Password has been reset successfully',
    'auth.usernameTaken': 'Username is already taken',
    'auth.accountDisabled': 'Your account has been disabled.',
    'auth.resendOtpSuccess': 'OTP has been resent successfully',
    'auth.noPendingOtp': 'Please register First',
    'auth.noResetRequest': 'Invalid OTP',
    'auth.subadminCreated': 'Subadmin created successfully',
    'auth.mobileNumberExists': 'Mobile number already exists',
    'auth.emailExists': 'Email already exists',
    'error.subadminNotFound': 'Subadmin not found',

    // questions
    'questions.questionCreated': 'Question created successfully',
    'questions.questionUpdated': 'Question updated successfully',
    'questions.listRetrieved': 'Questions retrieved successfully',
    'questions.saveFailed': 'Failed to save answers',  
    'questions.notFound': 'One or more questions not found',
    'questions.submitFailed': 'Failed to submit answers', 
    'questions.answersSubmitted': 'Answers submitted successfully',
    'questions.questionDeleted': 'Question deleted successfully',

    // projects 
    'projects.projectNotFound': 'Project not found',
    'projects.adminCannotApply': 'Admin cannot apply for this project',
    'users.userNotActive': 'User is not active',
    'users.userNotVerified': 'User is not verified',
    'projects.projectNotPublished': 'Project is not published',
    'projects.projectNotActive': 'Project is not active',
    'projects.projectNotStarted': 'Project is not started',
    'projects.projectNotEnded': 'Project is not ended',
    'projects.projectAlreadyApplied': 'User already applied for this project',
    'projects.projectExpired': 'Project is expired',
    'projects.alreadyApplied': 'User already applied for this project',
    'projects.projectClosed': 'Project is closed',
    'projects.listRetrieved': 'Projects retrieved successfully',
    'projects.invalidRole': 'Admin cannot be assigned to a project',
    'categories.projectCountUpdated': 'Project count updated successfully',

  };

  /**
   * Get translation function from request or use default i18next
   */
  private static getT(req?: Request): typeof i18next.t {
    return req?.t || i18next.t.bind(i18next);
  }

  /**
   * Get translated message with fallback to default English
   */
  private static getTranslatedMessage(messageKey: string, req?: Request): string {
    const t = this.getT(req);
    let translated = t(messageKey);
    
    // If translation returns the key itself, use fallback
    if (translated === messageKey && this.DEFAULT_MESSAGES[messageKey]) {
      translated = this.DEFAULT_MESSAGES[messageKey];
    }
    
    return translated;
  }

  /**
   * Get current language from request or default
   */
  private static getLanguage(req?: Request): string {
    return req?.language || i18next.language || process.env.DEFAULT_LOCALE || 'en';
  }

  static success<T>(
    res: Response,
    data: T,
    messageKey?: string,
    statusCode: number = StatusCodes.OK,
    meta?: Record<string, any>,
    req?: Request
  ): Response {
    const language = this.getLanguage(req);
    
    const response: StandardResponse<T> = {
      status: 'success',
      statusCode,
      data,
      ...(messageKey && { message: this.getTranslatedMessage(messageKey, req) }),
      meta: {
        timestamp: new Date().toISOString(),
        version: process.env.API_VERSION || 'v1',
        language,
        ...meta,
      },
    };

    return res.status(statusCode).json(response);
  }

  static error(
    res: Response,
    messageKey: string,
    statusCode: number = StatusCodes.INTERNAL_SERVER_ERROR,
    data?: any,
    meta?: Record<string, any>,
    req?: Request
  ): Response {
    const language = this.getLanguage(req);
    const message = this.getTranslatedMessage(messageKey, req);
    
    const response: StandardResponse = {
      status: 'error',
      statusCode,
      message,
      ...(data && { data }),
      meta: {
        timestamp: new Date().toISOString(),
        version: process.env.API_VERSION || 'v1',
        language,
        ...meta,
      },
    };

    return res.status(statusCode).json(response);
  }

  static created<T>(
    res: Response,
    data: T,
    messageKey?: string,
    meta?: Record<string, any>,
    req?: Request
  ): Response {
    return this.success(
      res,
      data,
      messageKey || 'api.responses.created',
      StatusCodes.CREATED,
      meta,
      req
    );
  }

  static noContent(res: Response, messageKey?: string, req?: Request): Response {
    const language = this.getLanguage(req);
    
    return res.status(StatusCodes.NO_CONTENT).json({
      status: 'success',
      statusCode: StatusCodes.NO_CONTENT,
      message: this.getTranslatedMessage(messageKey || 'api.responses.noContent', req),
      meta: {
        timestamp: new Date().toISOString(),
        version: process.env.API_VERSION || 'v1',
        language,
      },
    });
  }
}

