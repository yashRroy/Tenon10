"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "../../lib/supabase/client"

export default function AdminPage() {
  const router = useRouter()
  const supabase = createClient()

  const [allowed, setAllowed] = useState(false)
  const [loading, setLoading] = useState(true)

  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [category, setCategory] = useState("bakery")
  const [stock, setStock] = useState("20")

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: userData } = await supabase.auth.getUser()

      if (!userData.user) {
        router.push("/auth/login")
        return
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userData.user.id)
        .single()

      if (profile?.role !== "admin") {
        alert("You are not admin")
        router.push("/")
        return
      }

      setAllowed(true)
      setLoading(false)
    }

    checkAdmin()
  }, [])

  const addProduct = async () => {
    const { error } = await supabase.from("products").insert({
      name,
      price: Number(price),
      image_url: imageUrl,
      category,
      stock: Number(stock),
    })

    if (error) {
      alert(error.message)
      return
    }

    alert("Product added")

    setName("")
    setPrice("")
    setImageUrl("")
    setCategory("bakery")
    setStock("20")
  }

  if (loading) {
    return <main className="container">Checking admin access...</main>
  }

  if (!allowed) return null

  return (
    <main className="container">
      <h1>Admin Dashboard</h1>

      <div className="checkout-box">
        <h2>Add Product</h2>

        <input
          placeholder="Product name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        <input
          placeholder="Image URL"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />

        <input
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />

        <input
          placeholder="Stock"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
        />

        <button onClick={addProduct}>Add Product</button>
      </div>
    </main>
  )
}