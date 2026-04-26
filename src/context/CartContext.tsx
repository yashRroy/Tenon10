"use client"

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"

export type Product = {
  id: string
  name: string
  price: number
  image_url: string
}

export type CartItem = Product & {
  quantity: number
}

type CartContextType = {
  items: CartItem[]
  total: number
  cartCount: number
  setCartUser: (userId: string | null) => void
  addToCart: (product: Product) => void
  removeFromCart: (id: string) => void
  increaseQty: (id: string) => void
  decreaseQty: (id: string) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextType | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [userId, setUserId] = useState<string | null>(null)

  const cartKey = userId ? `crumb-cart-${userId}` : null

  const setCartUser = (id: string | null) => {
    setUserId(id)

    if (!id) {
      setItems([])
      return
    }

    const savedCart = localStorage.getItem(`crumb-cart-${id}`)
    setItems(savedCart ? JSON.parse(savedCart) : [])
  }

  useEffect(() => {
    if (cartKey) {
      localStorage.setItem(cartKey, JSON.stringify(items))
    }
  }, [items, cartKey])

  const addToCart = (product: Product) => {
    if (!userId) {
      alert("Please login first")
      return
    }

    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id)

      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...prev, { ...product, price: Number(product.price), quantity: 1 }]
    })
  }

  const removeFromCart = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const increaseQty = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    )
  }

  const decreaseQty = (id: string) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  const clearCart = () => {
    setItems([])
    if (cartKey) localStorage.removeItem(cartKey)
  }

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  )

  const cartCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  )

  return (
    <CartContext.Provider
      value={{
        items,
        total,
        cartCount,
        setCartUser,
        addToCart,
        removeFromCart,
        increaseQty,
        decreaseQty,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error("useCart must be used inside CartProvider")
  return context
}