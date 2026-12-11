import Navigation from "./Navigation";

export default function Header() {
  return (
    <header className="border-b border-primary-2">
      <div className="mx-auto flex items-center justify-center">
        <Navigation />
      </div>
    </header>
  );
}
