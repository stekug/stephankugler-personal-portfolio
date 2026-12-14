import { PropsWithChildren } from "react";

export default function SectionModul({ children }: PropsWithChildren) {
  return (
    <section className="flex flex-col items-center justify-center p-10">
      {children}
    </section>
  );
}
