import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

async function toDataUrl(url) {
  const response = await fetch(url)
  const blob = await response.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

export async function generateOrderBill(order, settings) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 40
  let y = 40

  if (settings?.logo_url) {
    try {
      const imgData = await toDataUrl(settings.logo_url)
      doc.addImage(imgData, 'PNG', margin, y, 55, 55)
    } catch {
      // logo failed to load — continue without it rather than blocking the bill
    }
  }

  doc.setFontSize(18)
  doc.setTextColor(11, 18, 32)
  doc.text(settings?.pharmacy_name || 'National Pharmacy', margin + 65, y + 20)
  doc.setFontSize(9)
  doc.setTextColor(110)
  doc.text('Wide range of drugs & cosmetics', margin + 65, y + 35)

  doc.setFontSize(9)
  doc.setTextColor(80)
  const contactLines = [settings?.address, settings?.phone, settings?.email].filter(Boolean)
  contactLines.forEach((line, i) => {
    doc.text(line, pageWidth - margin, y + i * 12, { align: 'right' })
  })

  y += 80
  doc.setDrawColor(225)
  doc.line(margin, y, pageWidth - margin, y)
  y += 28

  doc.setFontSize(14)
  doc.setTextColor(20)
  doc.text('Invoice', margin, y)
  doc.setFontSize(10)
  doc.setTextColor(90)
  doc.text(`Order #: ${order.order_number}`, pageWidth - margin, y - 4, { align: 'right' })
  doc.text(`Date: ${new Date(order.created_at).toLocaleDateString('en-IN')}`, pageWidth - margin, y + 10, { align: 'right' })

  y += 25
  doc.setFontSize(10)
  doc.setTextColor(20)
  doc.text('Bill To:', margin, y)
  doc.setTextColor(80)
  doc.text(order.full_name, margin, y + 14)
  doc.text(order.phone, margin, y + 28)
  doc.text(`${order.address}, ${order.city}, ${order.state} - ${order.pincode}`, margin, y + 42, {
    maxWidth: pageWidth - margin * 2,
  })

  y += 75

  const rows = order.order_items.map((i) => [i.medicine_name, i.quantity, `Rs ${i.price}`, `Rs ${i.subtotal}`])
  autoTable(doc, {
    startY: y,
    head: [['Medicine', 'Qty', 'Price', 'Subtotal']],
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [16, 185, 129] },
    styles: { fontSize: 9 },
  })

  let finalY = doc.lastAutoTable.finalY + 20

  doc.setFontSize(10)
  doc.setTextColor(60)
  doc.text(`Subtotal: Rs ${order.subtotal}`, pageWidth - margin, finalY, { align: 'right' })
  doc.text(
    `Delivery: ${order.delivery_fee === 0 ? 'Free' : `Rs ${order.delivery_fee}`}`,
    pageWidth - margin, finalY + 14, { align: 'right' }
  )
  doc.setFontSize(12)
  doc.setFont(undefined, 'bold')
  doc.setTextColor(20)
  doc.text(`Total: Rs ${order.total}`, pageWidth - margin, finalY + 32, { align: 'right' })
  doc.setFont(undefined, 'normal')

  finalY += 55
  doc.setFontSize(9)
  doc.setTextColor(90)
  doc.text('Payment Method: Cash on Delivery', margin, finalY)

  const sigY = finalY + 90
  doc.setDrawColor(150)
  doc.line(pageWidth - margin - 160, sigY, pageWidth - margin, sigY)
  doc.setFontSize(9)
  doc.setTextColor(90)
  doc.text('Pharmacist Signature', pageWidth - margin - 80, sigY + 14, { align: 'center' })

  doc.save(`Invoice_${order.order_number}.pdf`)
}