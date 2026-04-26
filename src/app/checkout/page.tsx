"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "../../lib/supabase/client"
import { useCart } from "../../context/CartContext"

export default function CheckoutPage() {
  const router = useRouter()
  const supabase = createClient()

  const { items, total, clearCart } = useCart()

  const [checkingUser, setCheckingUser] = useState(true)
  const [name, setName] = useState("")
  const [address, setAddress] = useState("")
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState("")

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser()

      if (!data.user) {
        router.push("/auth/login")
        return
      }

      setEmail(data.user.email || "")
      setCheckingUser(false)
    }

    checkUser()
  }, [])

  const placeOrder = async () => {
    if (!name || !address) {
      alert("Please fill all fields")
      return
    }

    if (items.length === 0) {
      alert("Cart is empty")
      router.push("/")
      return
    }

    setLoading(true)

    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        customer_name: name,
        customer_email: email,
        delivery_address: address,
        total,
      })
      .select()
      .single()

    if (error) {
      alert(error.message)
      setLoading(false)
      return
    }

    const orderItems = items.map((item) => ({
      order_id: order.id,
      product_id: item.id,
      product_name: item.name,
      quantity: item.quantity,
      price: item.price,
    }))

    const { error: itemError } = await supabase
      .from("order_items")
      .insert(orderItems)

    if (itemError) {
      alert(itemError.message)
      setLoading(false)
      return
    }

    clearCart()
    router.push(`/order-success?orderId=${order.id}`)
  }

  if (checkingUser) {
    return <main className="container">Checking login...</main>
  }

  return (
    <main className="container">
      <h1>Checkout</h1>

      <div className="checkout-box">
        <input
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input value={email} disabled />

        <textarea
          placeholder="Delivery address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />

        <h2>Total: ₹{total}</h2>

        <button onClick={placeOrder} disabled={loading}>
          {loading ? "Placing Order..." : "Place Order"}
        </button>
      </div>
    </main>
  )
}