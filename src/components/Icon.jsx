import React from "react";
import {
  Baby,
  BadgeCheck,
  Bath,
  Brain,
  BriefcaseMedical,
  Clock,
  CreditCard,
  Droplet,
  Dumbbell,
  Eye,
  Gift,
  Headphones,
  HeartPulse,
  Leaf,
  Percent,
  Pill,
  Salad,
  Scissors,
  ShieldCheck,
  ShieldPlus,
  Sparkles,
  Stethoscope,
  TestTube,
  Thermometer,
  ThermometerSnowflake,
  Truck,
  Wind,
} from "lucide-react";

// The data files store icon names as text (e.g. "Pill"), because a
// database can only store text. This turns the text into the picture.
const ICONS = {
  Baby,
  BadgeCheck,
  Bath,
  Brain,
  BriefcaseMedical,
  Clock,
  CreditCard,
  Droplet,
  Dumbbell,
  Eye,
  Gift,
  Headphones,
  HeartPulse,
  Leaf,
  Percent,
  Pill,
  Salad,
  Scissors,
  ShieldCheck,
  ShieldPlus,
  Sparkles,
  Stethoscope,
  TestTube,
  Thermometer,
  ThermometerSnowflake,
  Truck,
  Wind,
};

export default function Icon({ name, size = 20, ...rest }) {
  const Picture = ICONS[name] || Pill;
  return <Picture size={size} {...rest} />;
}
