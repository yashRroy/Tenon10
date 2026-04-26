import Link from "next/link"

export default function OrderSuccessPage({
  searchParams,
}: {
  searchParams: { orderId?: string }
}) {
  return (
    <main className="container success">
      <h1>Order Successful ✅</h1>
      <p>Your bakery order has been placed.</p>

      {searchParams.orderId && (
        <>
          <p>
            Order ID: <b>{searchParams.orderId}</b>
          </p>

          <Link href={`/orders/${searchParams.orderId}`}>
            <button>Track Live Order</button>
          </Link>
        </>
      )}

      <Link href="/">
        <button>Back to Home</button>
      </Link>
    </main>
  )
}