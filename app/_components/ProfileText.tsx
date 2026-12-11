import SectionContent from "./SectionContent";
import TechElement from "./TechElement";
import SectionHeading from "./SectionHeading";

export default function ProfileText() {
  return (
    <>
      <SectionContent id="about" as="article" className="mb-8 text-lg">
        <SectionHeading>Behind the code</SectionHeading>
        <p className="mb-4">
          Hi, I’m Stephan, a software developer with a background in 3D motion
          design. My journey started in the creative industry, working on visual
          storytelling and interactive media. But my fascination with
          problem-solving and technology led me into software development, where
          I now specialize in JavaScript, React, Angular and backend
          technologies like Node.js.
        </p>
        <p className="mb-4">
          In 2025, I joined adesso as a software developer, where I get to work
          on exciting projects that blend creativity with technical expertise. I
          enjoy crafting clean, user-friendly applications and constantly
          expanding my skill set.
        </p>
        <p>
          When I’m not coding, you’ll probably find me riding my gravel bike,
          playing guitar, or diving into the latest tech trends. 🚀
        </p>
      </SectionContent>
      <section className="w-full max-w-2xl text-lg">
        <SectionHeading>My current tech stack</SectionHeading>
        <div>
          <p>
            These are technologies I use in my day to day work and I´m learning
            at the moment.{" "}
          </p>
          <div className="mt-2 flex flex-row flex-wrap gap-1 sm:gap-2">
            <TechElement name="HTML5" />
            <TechElement name="CSS" />
            <TechElement name="React.js" />
            <TechElement name="Next.js" />
            <TechElement name="Javascript" />
            <TechElement name="Node.js" />
            <TechElement name="Auth.js" />
            <TechElement name="Tailwind" />
            <TechElement name="Styled Components" />
            <TechElement name="Typescript" />
            <TechElement name="Cloudinary" />
            <TechElement name="Supabase" />
            <TechElement name="MongoDB" />
            <TechElement name="Angular" />
          </div>
        </div>
      </section>
    </>
  );
}
