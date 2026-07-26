import { MessageCircle } from 'lucide-react'

export default function WhatsAppButton() {
  const number = import.meta.env.VITE_WHATSAPP_NUMBER
  const message = encodeURIComponent('Hi, I have a question about medicines on National Pharmacy.')
  const href = `https://wa.me/${number}?text=${message}`

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-[#25D366] text-white pl-3 pr-4 py-3 rounded-full shadow-lg hover:brightness-95 transition"
    >
      <MessageCircle size={20} />
      <span className="text-sm font-medium hidden sm:inline">Chat with us</span>
    </a>
  )
}