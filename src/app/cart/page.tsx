"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "../../lib/supabase/client"
import { useCart } from "../../context/CartContext"

export default function CartPage() {
  const router = useRouter()
  const supabase = createClient()

  const [checking, setChecking] = useState(true)

  const {
    items,
    total,
    increaseQty,
    decreaseQty,
    removeFromCart,
    clearCart,
  } = useCart()

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser()

      if (!data.user) {
        router.push("/auth/login")
        return
      }

      setChecking(false)
    }

    checkUser()
  }, [])

  if (checking) {
    return <main className="container">Checking login...</main>
  }

  return (
    <main className="container">
      <h1>Your Cart 🛒</h1>

      {items.length === 0 && (
        <>
          <p>Your cart is empty.</p>
          <Link href="/">
            <button>Shop Products</button>
          </Link>
        </>
      )}

      {items.map((item) => (
        <div className="cart-item" key={item.id}>
          <img src={item.image_url} alt={item.name} />

          <div className="cart-info">
            <h3>{item.name}</h3>
            <p>₹{item.price}</p>

            <div className="cart-actions">
              <button onClick={() => decreaseQty(item.id)}>-</button>
              <span>{item.quantity}</span>
              <button onClick={() => increaseQty(item.id)}>+</button>
              <button onClick={() => removeFromCart(item.id)}>Remove</button>
            </div>
          </div>
        </div>
      ))}

      {items.length > 0 && (
       <div className="cart-summary">
       <h2>Total: ₹{total}</h2>
     
       <div className="cart-summary-actions">
         <button className="clear-cart-btn" onClick={clearCart}>
           Clear Cart
         </button>
     
         <Link href="/checkout">
           <button className="checkout-btn">Go to Checkout</button>
         </Link>
       </div>
     </div>
      )}
    </main>
  )
}