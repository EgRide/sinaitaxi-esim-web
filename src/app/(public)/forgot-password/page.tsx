import type { Metadata } from 'next';
import { AuthFrame } from '@/site/AuthFrame';
import { ForgotPasswordForm } from './ForgotPasswordForm';

export const metadata: Metadata = {
  title: 'Reset your password',
  description: 'Get a link by email to reset your Sinai Taxi account password.',
  alternates: { canonical: '/forgot-password' },
};

export default function ForgotPasswordPage() {
  return <AuthFrame back={{ href: '/login', name: 'Back to sign in' }} title="Forgot your password?" sub="Enter your account email and we’ll send you a one-time link to choose a new password."><ForgotPasswordForm /></AuthFrame>;
}
