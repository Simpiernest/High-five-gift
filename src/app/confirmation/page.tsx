import type { Metadata } from 'next';
import { ConfirmationPage } from '@/components/OrderPages';

export const metadata: Metadata = { title: 'Order Ready', robots: { index: false } };
export default ConfirmationPage;
