import type { Metadata } from 'next';
import { WaiterBoard } from '@/components/staff/WaiterBoard';

export const metadata: Metadata = {
  title: 'Floor · The Pass',
};

export default function WaiterPage() {
  return <WaiterBoard />;
}
