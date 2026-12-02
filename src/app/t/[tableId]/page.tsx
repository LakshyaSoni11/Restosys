import { TableExperience } from '@/components/menu/TableExperience';

export default function TablePage({ params }: { params: { tableId: string } }) {
  return <TableExperience tableId={params.tableId} />;
}
