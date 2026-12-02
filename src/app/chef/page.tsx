import type { Metadata } from 'next';
import { ChefBoard } from '@/components/staff/ChefBoard';

export const metadata: Metadata = {
  title: 'Kitchen · The Pass',
};

export default function ChefPage() {
  return <ChefBoard />;
}
