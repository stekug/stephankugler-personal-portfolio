import { twMerge } from "tailwind-merge";
import type { SectionId } from "@/app/_lib/sections";

interface Props {
  id: SectionId;
  as?: "section" | "article" | "div";
  className?: string;
  children: React.ReactNode;
}

export default function SectionContent({
  id,
  as: Tag = "section",
  className,
  children,
}: Props) {
  return (
    <Tag
      id={id}
      className={twMerge("w-full max-w-2xl scroll-mt-20", className)}
    >
      {children}
    </Tag>
  );
}
