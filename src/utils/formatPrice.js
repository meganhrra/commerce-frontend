export const formatPrice = (price) => {
  if (price === null || price === undefined) return ''
  return `RD$ ${Number(price).toLocaleString('es-DO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}
