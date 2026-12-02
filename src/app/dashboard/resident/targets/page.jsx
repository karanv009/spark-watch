import ResidentDetail from '../ResidentDetail';

export const metadata = { title: 'Resident Targets | Spark Watch' };

export default function ResidentTargets({ searchParams }) {
  return <ResidentDetail selection={searchParams} mode="targets" />;
}
