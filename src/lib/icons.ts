import {
  Plane, Palmtree, Hotel, CreditCard, Mail, Phone, Globe, Home,
  FileText, PenLine, Users, Settings, Shield, Award, Clock,
  Headphones, Star, MapPin, MessageSquare, Tag, Info, HelpCircle,
  ChevronRight, ExternalLink, Bookmark, Heart, Camera, ShoppingBag,
  Briefcase, Calendar, Map, Navigation, Compass, Anchor, Coffee,
  type LucideIcon
} from "lucide-react";

// All available icons in the project — used for admin icon picker and frontend rendering
export const ICON_MAP: Record<string, LucideIcon> = {
  plane: Plane,
  palmtree: Palmtree,
  hotel: Hotel,
  "credit-card": CreditCard,
  mail: Mail,
  phone: Phone,
  globe: Globe,
  home: Home,
  "file-text": FileText,
  "pen-line": PenLine,
  users: Users,
  settings: Settings,
  shield: Shield,
  award: Award,
  clock: Clock,
  headphones: Headphones,
  star: Star,
  "map-pin": MapPin,
  "message-square": MessageSquare,
  tag: Tag,
  info: Info,
  "help-circle": HelpCircle,
  "chevron-right": ChevronRight,
  "external-link": ExternalLink,
  bookmark: Bookmark,
  heart: Heart,
  camera: Camera,
  "shopping-bag": ShoppingBag,
  briefcase: Briefcase,
  calendar: Calendar,
  map: Map,
  navigation: Navigation,
  compass: Compass,
  anchor: Anchor,
  coffee: Coffee,
};

export const ICON_NAMES = Object.keys(ICON_MAP);

export function getIcon(name: string | null | undefined): LucideIcon | null {
  if (!name) return null;
  return ICON_MAP[name] ?? null;
}

// Default icon mapping by URL path (fallback when no icon is set)
export const URL_ICON_DEFAULTS: Record<string, string> = {
  "/flights": "plane",
  "/holidays": "palmtree",
  "/hotels": "hotel",
  "/visa": "credit-card",
  "/contact": "mail",
  "/about": "info",
};

export function getIconForUrl(url: string, iconName?: string | null): LucideIcon {
  if (iconName && ICON_MAP[iconName]) return ICON_MAP[iconName];
  const defaultKey = URL_ICON_DEFAULTS[url];
  if (defaultKey && ICON_MAP[defaultKey]) return ICON_MAP[defaultKey];
  return Globe;
}
