import Link from "next/link";
import { SECTIONS } from "@/app/_lib/sections";

const linkStyles =
  "hover:text-accentGreen-1 hover:border-t-2 border-accentGreen-1 transition-colors";

export default function Navigation() {
  return (
    <nav className="text-md fixed top-0 z-50 flex w-full overflow-visible bg-primary-8 py-5 backdrop-blur-xs sm:text-xl md:text-2xl">
      <ul className="text-l flex w-full justify-center gap-6 font-extrabold md:gap-14">
        {SECTIONS.map(({ id, label }) => (
          <li key={id}>
            <Link href={`#${id}`} className={linkStyles}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
