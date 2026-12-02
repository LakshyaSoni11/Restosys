import type { Metadata } from 'next';
import { AuthForm } from '@/components/auth/AuthForm';

export const metadata: Metadata = {
  title: 'Staff sign in · The Pass',
};

export default function StaffLoginPage() {
  return <AuthForm mode="login" redirect="/staff/orders" />;
}
