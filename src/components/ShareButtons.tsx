import { Link } from "react-router-dom";
import { Facebook, Twitter, Linkedin, Mail, LinkIcon, Check } from "lucide-react";
import { useState } from "react";

interface ShareButtonsProps {
  url: string;
  title: string;
}

export default function ShareButtons({ url, title }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const encoded = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const buttons = [
    { icon: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}`, label: "Facebook", color: "hover:bg-[#1877f2] hover:text-white hover:border-[#1877f2]" },
    { icon: Twitter, href: `https://twitter.com/intent/tweet?url=${encoded}&text=${encodedTitle}`, label: "Twitter", color: "hover:bg-[#1da1f2] hover:text-white hover:border-[#1da1f2]" },
    { icon: Linkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`, label: "LinkedIn", color: "hover:bg-[#0a66c2] hover:text-white hover:border-[#0a66c2]" },
    { icon: Mail, href: `mailto:?subject=${encodedTitle}&body=${encoded}`, label: "Email", color: "hover:bg-foreground hover:text-background hover:border-foreground" },
  ];

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {buttons.map(({ icon: Icon, href, label, color }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${label}`}
          className={`w-9 h-9 rounded-full border border-border bg-background text-muted-foreground flex items-center justify-center transition-all duration-200 ${color}`}
        >
          <Icon className="w-4 h-4" />
        </a>
      ))}
      <button
        onClick={handleCopy}
        aria-label="Copy link"
        className="w-9 h-9 rounded-full border border-border bg-background text-muted-foreground flex items-center justify-center transition-all duration-200 hover:bg-primary hover:text-primary-foreground hover:border-primary"
      >
        {copied ? <Check className="w-4 h-4" /> : <LinkIcon className="w-4 h-4" />}
      </button>
    </div>
  );
}
