import SEO from '../../components/common/SEO'
import { ShieldCheck, Truck, Clock } from 'lucide-react'

export default function About() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-14">
      <SEO
        title="About Us"
        description="National Pharma is a licensed pharmacy in Electronic City, Bangalore, offering genuine medicines with fast, reliable home delivery."
        path="/about"
      />
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">About National Pharma</h1>
      <p className="text-gray-600 dark:text-gray-300 mt-4 leading-relaxed">
        National Pharma is a licensed neighbourhood pharmacy based in Electronic City, Bangalore,
        offering a wide range of genuine medicines, health products, and everyday essentials.
        We're committed to clinical accuracy, authentic sourcing, and getting your order to your
        door quickly and reliably.
      </p>

      <div className="grid sm:grid-cols-3 gap-4 mt-10">
        <div className="border border-gray-100 dark:border-white/10 rounded-xl p-5 text-center">
          <ShieldCheck className="mx-auto text-brand-600" size={24} />
          <p className="text-sm font-medium text-gray-900 dark:text-white mt-2">100% Genuine</p>
        </div>
        <div className="border border-gray-100 dark:border-white/10 rounded-xl p-5 text-center">
          <Truck className="mx-auto text-brand-600" size={24} />
          <p className="text-sm font-medium text-gray-900 dark:text-white mt-2">Home Delivery</p>
        </div>
        <div className="border border-gray-100 dark:border-white/10 rounded-xl p-5 text-center">
          <Clock className="mx-auto text-brand-600" size={24} />
          <p className="text-sm font-medium text-gray-900 dark:text-white mt-2">Open Daily</p>
        </div>
      </div>
    </div>
  )
}