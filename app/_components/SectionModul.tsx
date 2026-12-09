import { PropsWithChildren } from "react";

interface Props extends PropsWithChildren {
  customBg: "bg-custom1" | "bg-custom2";
}

export default function SectionModul({ children, customBg }: Props) {
  return (
    <section
      className={`flex flex-col items-center justify-center p-10 ${customBg}`}
    >
      {children}
    </section>
  );
}
