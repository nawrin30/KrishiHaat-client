import DemoCheckout from './DemoCheckout';

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const params = await searchParams;
  return <DemoCheckout orderId={params.order || ''} />;
}
