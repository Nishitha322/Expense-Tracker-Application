export const currency = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(n || 0))

export const formatDate = (d) => {
  if (!d) return ''
  const date = new Date(d)
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export const monthName = (m) => {
  if (!m) return ''
  const [y, mm] = m.split('-')
  return new Date(`${y}-${mm}-01`).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  })
}
