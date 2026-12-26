import {
  Check,
  Clock,
  CreditCard,
  Gift,
  Heart,
  HelpCircle,
  Info,
  Lock,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCcw,
  Search,
  Shield,
  Star,
  Truck,
  User,
  type LucideIcon,
} from "lucide-react";
import { isAllowedHomepageIcon } from "@/lib/home-faq-process";

const ICONS: Record<string, LucideIcon> = {
  help: HelpCircle,
  info: Info,
  truck: Truck,
  refresh: RefreshCcw,
  shield: Shield,
  card: CreditCard,
  package: Package,
  clock: Clock,
  "map-pin": MapPin,
  phone: Phone,
  mail: Mail,
  star: Star,
  check: Check,
  gift: Gift,
  lock: Lock,
  user: User,
  search: Search,
  heart: Heart,
};

export function HomepageSectionIcon({
  name,
  className,
}: {
  name?: string;
  className?: string;
}) {
  if (!isAllowedHomepageIcon(name)) return null;
  const Icon = ICONS[name];
  if (!Icon) return null;
  return <Icon className={className} aria-hidden />;
}
