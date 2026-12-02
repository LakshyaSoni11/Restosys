import type { Metadata } from 'next';
import StaffOrders from '@/components/staff/StaffOrders';

export const metadata: Metadata = {
  title: 'Orders · The Pass',
};

export default function StaffOrdersPage() {
  return <StaffOrders />;
}
