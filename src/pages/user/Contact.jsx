import SEO from '../../components/common/SEO'
import { Phone, MapPin, Mail } from 'lucide-react'
import { useStoreSettings } from '../../hooks/useStoreSettings'

export default function Contact() {
  const { settings } = useStoreSettings()

  return (
    <div className="max-w-3xl mx-auto px-4 py-14">
      <SEO
        title="Contact Us"
        description="Get in touch with National Pharma, Electronic City, Bangalore — call, WhatsApp, or visit our store."
        path="/contact"
      />
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Contact Us</h1>

      <div className="space-y-4 mt-6">
        <p className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
          <Phone size={18} className="text-brand-600 shrink-0" />
          99164 94513 · 84890 36009
        </p>
        <p className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
          <MapPin size={18} className="text-brand-600 shrink-0 mt-0.5" />
          182/8 Brookfield Circle, Singena Agrahara, Electronic City, Bangalore - 560100
        </p>
        {settings?.email && (
          <p className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
            <Mail size={18} className="text-brand-600 shrink-0" />
            {settings.email}
          </p>
        )}
      </div>
    </div>
  )
}