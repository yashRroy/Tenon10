"use client"

import { useCart } from "../context/CartContext"

export default function ProductCard({ product }: { product: any }) {
  const { items, addToCart, increaseQty, decreaseQty } = useCart()

  const cartItem = items.find((item) => item.id === product.id)

  return (
    <div className="card">
      <img src={product.image_url} alt={product.name} />

      <div className="card-content">
        <p className="category">{product.category}</p>
        <h3>{product.name}</h3>
        <p className="price">₹{product.price}</p>

        {!cartItem ? (
          <button
            onClick={() =>
              addToCart({
                id: product.id,
                name: product.name,
                price: Number(product.price),
                image_url: product.image_url,
              })
            }
          >
            Add to Cart
          </button>
        ) : (
          <div className="counter">
            <button onClick={() => decreaseQty(product.id)}>-</button>
            <span>{cartItem.quantity}</span>
            <button onClick={() => increaseQty(product.id)}>+</button>
          </div>
        )}
      </div>
    </div>
  )
}