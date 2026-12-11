import { Suspense } from "react";
import { Header } from "@/components/storefront/Header";
import { MyOrders } from "@/components/orders/MyOrders";

export default function MyOrdersPage() {
  return (
    <>
      <Header />
      <Suspense fallback={null}>
        <MyOrders />
      </Suspense>
    </>
  );
}
