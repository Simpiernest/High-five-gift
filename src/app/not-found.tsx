import Link from 'next/link';
import { Button } from '@/components/ui/button';
export default function NotFound() {
  return <div className="shell inner-page not-found"> 
    <h1>Page Not Found</h1><p>Explore the latest jewellery and personalized gifts from HighFive.</p>
    <Button asChild><Link href="/shop">Back to the Shop</Link></Button>
  </div>;
}
