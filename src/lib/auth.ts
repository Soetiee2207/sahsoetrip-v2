import { NextAuthOptions } from 'next-auth';
import GithubProvider from 'next-auth/providers/github';
import { DrizzleAdapter } from '@auth/drizzle-adapter';
import { db } from '../db';
import { users, accounts, sessions, verificationTokens } from '../db/schema';
import type { Adapter } from 'next-auth/adapters';

export const authOptions: NextAuthOptions = {
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }) as Adapter,
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_ID || 'placeholder',
      clientSecret: process.env.GITHUB_SECRET || 'placeholder',
    }),
  ],
  session: {
    strategy: 'database',
  },
  callbacks: {
    async signIn({ user }) {
      const allowedEmails = ['sah@example.com', 'soe@example.com'];
      if (user.email && allowedEmails.includes(user.email)) {
        return true;
      }
      console.warn(`Blocked unauthorized login attempt from email: ${user.email}`);
      return false; 
    },
    async session({ session, user }) {
      if (session.user && user) {
        session.user.id = user.id;
      }
      return session;
    }
  },
};
