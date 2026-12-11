import ProjektCarousel from "./ProjektCarousel";
import SectionContent from "./SectionContent";
import SectionHeading from "./SectionHeading";

export default function Work() {
  return (
    <SectionContent id="work" className="mb-8">
      <SectionHeading>My Work</SectionHeading>
      <ProjektCarousel />
    </SectionContent>
  );
}
