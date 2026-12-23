import type { Metadata } from 'next';
import { ShopPage } from '@/components/ShoppingPages';
export const metadata: Metadata = { title: 'Shop Jewellery & Gifts', description: 'Browse jewellery, matching sets and personalized gifts from HighFive Supply Store in Ghana.' };
export default function Page() { return <ShopPage/>; }
