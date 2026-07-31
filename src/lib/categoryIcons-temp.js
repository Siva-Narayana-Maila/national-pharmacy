import {
  Pill, PillBottle, Droplet, Cross, Thermometer, Activity, Heart, HeartPulse,
  Sparkles, Sparkle, Baby, ShieldCheck, Stethoscope,
} from 'lucide-react'

const ICON_MAP = {
  'tablets': Pill,
  'capsules': PillBottle,
  'syrups': Droplet,
  'pain relief': Cross,
  'fever': Thermometer,
  'diabetes': Activity,
  'heart care': Heart,
  'blood pressure': HeartPulse,
  'vitamins': Sparkles,
  'baby care': Baby,
  'personal care': ShieldCheck,
  'skin care': Sparkle,
  'first aid': Cross,
  'medical devices': Stethoscope,
}

export function getCategoryIcon(name) {
  return ICON_MAP[(name ?? '').trim().toLowerCase()] ?? Pill
}