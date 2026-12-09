import Link from "next/link";
import SocialIcon, { type SocialIconName } from "./SocialIcon";

interface Props {
  href: string;
  icon: SocialIconName;
  label: string;
  size?: "md" | "lg";
}

const SIZE_CLASSES = { md: "h-8 w-8", lg: "h-12 w-12" } as const;

export default function IconLink({ href, icon, label, size = "md" }: Props) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
    >
      <SocialIcon
        name={icon}
        className={`${SIZE_CLASSES[size]} fill-accentGreen-1 transition-all duration-500 hover:scale-110 hover:fill-accentPink-1`}
      />
    </Link>
  );
}
