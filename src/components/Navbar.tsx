"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "../lib/supabase/client"
import { useCart } from "../context/CartContext"

export default function Navbar() {
  const router = useRouter()
  const supabase = createClient()

  const { cartCount, clearCart, setCartUser } = useCart()

  const [email, setEmail] = useState<string | null>(null)
  const [role, setRole] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const loadUser = async () => {
    const { data } = await supabase.auth.getUser()

    if (!data.user) {
      setEmail(null)
      setRole(null)
      setCartUser(null)
      setLoading(false)
      return
    }

    setEmail(data.user.email || null)
    setCartUser(data.user.id)

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single()

    setRole(profile?.role || "customer")
    setLoading(false)
  }

  useEffect(() => {
    loadUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadUser()
    })

    return () => subscription.unsubscribe()
  }, [])

  const logout = async () => {
    clearCart()
    setCartUser(null)
    await supabase.auth.signOut()

    setEmail(null)
    setRole(null)

    router.push("/auth/login")
    router.refresh()
  }

  return (
    <nav className="navbar">
      <Link href="/">Crumb 🍞</Link>

      <div className="nav-links">
        {!loading && email && <Link href="/">Home</Link>}

        {!loading && email && (
          <Link href="/cart" className="cart-link">
            Cart
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>
        )}

        {!loading && email && <Link href="/checkout">Checkout</Link>}

        {!loading && role === "admin" && <Link href="/admin">Admin</Link>}

        {!loading && !email && <Link href="/auth/login">Login</Link>}

        {!loading && email && (
          <>
            <Link href="/profile" className="profile-pill">
              {email.split("@")[0]}
            </Link>

            <button className="logout-btn" onClick={logout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  )
}