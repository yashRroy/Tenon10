"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { createClient } from "../../../lib/supabase/client"

const steps = [
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
]

const labels: Record<string, string> = {
  pending: "Order Placed",
  confirmed: "Order Confirmed",
  preparing: "Preparing Fresh Bakery",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
}

export default function LiveOrderPage() {
  const { id } = useParams()
  const supabase = createClient()

  const [order, setOrder] = useState<any>(null)
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadOrder = async () => {
      const { data: orderData } = await supabase
        .from("orders")
        .select("*")
        .eq("id", id)
        .single()

      const { data: itemData } = await supabase
        .from("order_items")
        .select("*")
        .eq("order_id", id)

      setOrder(orderData)
      setItems(itemData || [])
      setLoading(false)
    }

    loadOrder()

    const channel = supabase
      .channel("live-order-tracking")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${id}`,
        },
        (payload) => {
          setOrder(payload.new)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [id])

  if (loading) {
    return <main className="container">Loading order...</main>
  }

  if (!order) {
    return <main className="container">Order not found</main>
  }

  const currentIndex = steps.indexOf(order.status)

  return (
    <main className="container">
      <div className="tracking-card">
        <h1>Live Order Tracking 🚚</h1>

        <p>
          Order ID: <b>{order.id}</b>
        </p>

        <h2>₹{order.total}</h2>

        <div className="timeline">
          {steps.map((step, index) => {
            const active = index <= currentIndex

            return (
              <div className="timeline-row" key={step}>
                <div className={active ? "dot active-dot" : "dot"} />

                <div>
                  <h3 className={active ? "active-text" : ""}>
                    {labels[step]}
                  </h3>

                  <p>
                    {active
                      ? "Completed"
                      : "Waiting for update"}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <h2>Items</h2>

        {items.map((item) => (
          <div className="order-item" key={item.id}>
            <span>{item.product_name}</span>
            <span>
              {item.quantity} × ₹{item.price}
            </span>
          </div>
        ))}
      </div>
    </main>
  )
}