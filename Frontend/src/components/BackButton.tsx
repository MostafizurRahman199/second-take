import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
  href: string;
  label: string;
}

export function BackButton({ href, label }: BackButtonProps) {
  return (
    <Link href={href} className="back-btn">
      <ArrowLeft size={14} />
      {label}
    </Link>
  );
}
