import Link from "next/link"
import { createClient } from "../lib/supabase/server"
import ProductCard from "../components/ProductCard"

export const revalidate = 60

const PAGE_SIZE = 6

export default async function Home({
  searchParams,
}: {
  searchParams: { page?: string }
}) {
  const page = Number(searchParams.page || 1)
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  const supabase = createClient()

  const { data, error, count } = await supabase
    .from("products")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to)

  if (error) {
    return <main className="container">Error: {error.message}</main>
  }

  const totalPages = Math.max(1, Math.ceil((count || 0) / PAGE_SIZE))

  return (
    <main className="container">
      <section className="hero">
        <h1>Fresh Bakery Delivered</h1>
        <p>Premium cakes, breads, pastries and desserts.</p>
      </section>

      <div className="grid">
        {data?.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <div className="pagination">
        {page > 1 && (
          <Link href={`/?page=${page - 1}`}>
            <button>Previous</button>
          </Link>
        )}

        <span>Page {page} of {totalPages}</span>

        {page < totalPages && (
          <Link href={`/?page=${page + 1}`}>
            <button>Next</button>
          </Link>
        )}
      </div>
    </main>
  )
}