export default function ProductCard({ product, addToCart }) {
  return (
    <div className="bg-white shadow-lg rounded-2xl p-4 w-60 text-center hover:scale-105 transition">
      <img
        src={product.image}
        alt={product.name}
        className="w-full h-40 object-cover rounded-lg"
      />
      <h2 className="text-lg font-semibold mt-2">{product.name}</h2>
      <p className="text-pink-600 font-medium mt-1">₹{product.price}</p>
      <button
        onClick={() =>
          addToCart({
            productId: product.id,
            name: product.name,
            price: product.price,
          })
        }
        className="mt-3 bg-pink-500 text-white px-4 py-1 rounded-full"
      >
        Add to Cart
      </button>
    </div>
  );
}

