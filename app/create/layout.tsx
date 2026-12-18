import { redirect } from 'next/navigation';
import { isCfpCreationOpen } from '@/lib/cfp-config';

export const dynamic = 'force-dynamic';

export default function CreateLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if (!isCfpCreationOpen()) {
    redirect('/dashboard');
  }
  return children;
}
