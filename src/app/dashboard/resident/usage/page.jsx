import ResidentDetail from '../ResidentDetail';

export const metadata = { title: 'Resident Usage | Spark Watch' };

export default function ResidentUsage({ searchParams }) {
  return <ResidentDetail selection={searchParams} mode="usage" />;
}
