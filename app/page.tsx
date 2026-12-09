import AppToaster from "@/app/_components/AppToaster";
import Form from "@/app/_components/Form";
import ProfileLogo from "@/app/_components/ProfileLogo";
import ProfileText from "@/app/_components/ProfileText";
import SectionModul from "@/app/_components/SectionModul";
import Work from "@/app/_components/Work";
import Work3D from "@/app/_components/Work3D";

const SECTION_COMPONENTS = [ProfileLogo, ProfileText, Work, Work3D, Form];

export default function Page() {
  return (
    <>
      <AppToaster />
      {SECTION_COMPONENTS.map((Section, index) => (
        <SectionModul
          key={index}
          customBg={index % 2 === 0 ? "bg-custom1" : "bg-custom2"}
        >
          <Section />
        </SectionModul>
      ))}
    </>
  );
}
