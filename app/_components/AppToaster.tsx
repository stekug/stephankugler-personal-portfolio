import { Toaster } from "react-hot-toast";

// "!" nötig, da react-hot-toast seine Basis-Styles ungelayert setzt.
// text-[16px] statt text-base, damit die line-height des Toasters unverändert bleibt.
const TOAST_CLASSES =
  "max-w-[500px]! border-2! border-accentGreen-1! bg-primary-2! px-6! py-3! text-[16px]! text-primary-1!";

export default function AppToaster() {
  return (
    <Toaster
      position="top-center"
      gutter={12}
      containerClassName="m-2"
      toastOptions={{
        className: TOAST_CLASSES,
        success: { duration: 5000 },
        error: { duration: 5000 },
      }}
    />
  );
}
