"use client";

import { useState } from "react";

import Projects3D from "./Projects3D";
import ProjectButton from "./ProjectButton";
import SectionContent from "./SectionContent";
import SectionHeading from "./SectionHeading";

export default function Work3D() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleButton = (
    <ProjectButton onClick={() => setIsOpen((open) => !open)}>
      {isOpen ? "Hide 3D projects" : "Show 3D projects"}
    </ProjectButton>
  );

  return (
    <SectionContent id="throwback" className="mb-8 text-lg">
      <SectionHeading>Throwback: My 3D Creations</SectionHeading>
      <p>
        I mentioned that my background includes design and 3D animation. If
        you&apos;re interested in exploring my earlier work, just click the
        button on the website to see the projects.
      </p>
      {toggleButton}

      {isOpen && (
        <>
          <Projects3D />
          {toggleButton}
        </>
      )}
    </SectionContent>
  );
}
