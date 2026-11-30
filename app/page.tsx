import { redirect } from 'next/navigation';
import { firstLesson } from '@/lib/layout.shared';

export default function Page() {
  redirect(firstLesson);
}
