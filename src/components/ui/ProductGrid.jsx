import ProductCard from './ProductCard'

export default function ProductGrid({ articulos }) {
  if (!articulos?.length) return null
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {articulos.map((a) => (
        <ProductCard key={a.articulo_id} articulo={a} />
      ))}
    </div>
  )
}
