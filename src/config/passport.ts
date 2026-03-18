import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as AppleStrategy } from 'passport-apple';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import { Strategy as LocalStrategy } from 'passport-local';
import prisma from '@/config/database';
import authService from '@/services/authService';

export const googleStrategy = new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID || 'dummy-client-id',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'dummy-client-secret',
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:4001/auth/google/callback',
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      let user = await prisma.user.findFirst({
        where: {
          OR: [
            { email: profile.emails?.[0]?.value },
            { providerId: profile.id, provider: 'google' },
          ],
        },
      });

      if (!user) {
        user = await prisma.user.create({
          data: {
            email: profile.emails?.[0]?.value || '',
            firstName: profile.name?.givenName || '',
            lastName: profile.name?.familyName || '',
            provider: 'google',
            providerId: profile.id,
            profileImage: profile.photos?.[0]?.value,
          },
        });
      } else if (!user.providerId) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            provider: 'google',
            providerId: profile.id,
            profileImage: profile.photos?.[0]?.value || user.profileImage,
          },
        });
      }

      return done(null, user);
    } catch (error) {
      return done(error as Error, false);
    }
  }
);

export const appleStrategy = new AppleStrategy(
  {
    clientID: process.env.APPLE_CLIENT_ID || 'dummy-apple-client-id',
    teamID: process.env.APPLE_TEAM_ID || 'dummy-team-id',
    keyID: process.env.APPLE_KEY_ID || 'dummy-key-id',
    privateKeyPath: process.env.APPLE_PRIVATE_KEY_PATH || '',
    callbackURL: process.env.APPLE_CALLBACK_URL || 'http://localhost:4001/auth/apple/callback',
  } as any, // Type assertion for passport-apple options
  async (
    accessToken: string,
    refreshToken: string,
    idToken: string,
    profile: any,
    done: (error: any, user?: any) => void
  ) => {
    try {
      // Apple OAuth implementation
      // Note: Apple OAuth requires additional setup
      const decoded = JSON.parse(Buffer.from(idToken.split('.')[1], 'base64').toString());
      
      let user = await prisma.user.findFirst({
        where: {
          OR: [
            { email: decoded.email },
            { providerId: decoded.sub, provider: 'apple' },
          ],
        },
      });

      if (!user) {
        user = await prisma.user.create({
          data: {
            email: decoded.email || '',
            firstName: decoded.name?.firstName || '',
            lastName: decoded.name?.lastName || '',
            provider: 'apple',
            providerId: decoded.sub,
          },
        });
      }

      return done(null, user);
    } catch (error) {
      return done(error as Error, false);
    }
  }
);

export const jwtStrategy = new JwtStrategy(
  {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET || 'default-jwt-secret-for-development-only',
  },
  async (payload, done) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
      });

      if (user) {
        return done(null, user);
      }
      return done(null, false);
    } catch (error) {
      return done(error, false);
    }
  }
);

export const localStrategy = new LocalStrategy(
  {
    usernameField: 'email',
    passwordField: 'password',
  },
  async (email, password, done) => {
    try {
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user || !user.password) {
        return done(null, false, { message: 'Invalid email or password' });
      }

      const isPasswordValid = await authService.comparePassword(password, user.password);

      if (!isPasswordValid) {
        return done(null, false, { message: 'Invalid email or password' });
      }

      return done(null, user);
    } catch (error) {
      return done(error, false);
    }
  }
);

