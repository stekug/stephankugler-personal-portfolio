interface Props {
  children: React.ReactNode;
}

export default function SectionHeading({ children }: Props) {
  return (
    <span className="mb-4 block text-xl font-black tracking-wide text-accentPink-1 uppercase">
      {children}
    </span>
  );
}
