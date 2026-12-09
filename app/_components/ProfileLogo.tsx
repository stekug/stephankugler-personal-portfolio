import Image from "next/image";
import Link from "next/link";
import profilePic from "@/public/sk-profile-1.jpeg";
import IconLink from "./IconLink";
import SectionContent from "./SectionContent";

export default function ProfileLogo() {
  return (
    <SectionContent id="home" className="mt-10">
      <Link
        href="/"
        className="z-10 flex flex-col items-center rounded-full py-5"
      >
        <Image
          className="rounded-full shadow-[0px_0px_60px_rgba(50,60,90,0.5)]"
          src={profilePic}
          alt="Profile picture of Stephan Kugler"
          height="350"
          width="350"
          quality={100}
        />
      </Link>

      <div>
        <p className="mx-auto max-w-md py-5 text-center text-4xl font-normal">
          Hello, my name is{" "}
          <span className="font-black text-accentGreen-1 uppercase">
            Stephan Kugler.
          </span>{" "}
          I <span className="font-black text-accentPink-1">create</span>,{" "}
          <span className="font-black text-accentPink-1">code</span> and{" "}
          <span className="font-black text-accentPink-1">enjoy</span> every{" "}
          <span className="font-black text-accentPink-1">bit</span> of it!
        </p>
      </div>

      <div className="flex justify-center gap-10 py-5">
        <IconLink
          href="https://github.com/stekug"
          icon="github"
          label="GitHub profile"
          size="lg"
        />
        <IconLink
          href="https://www.linkedin.com/in/stephan-kugler-149163115/"
          icon="linkedin"
          label="LinkedIn profile"
          size="lg"
        />
      </div>
    </SectionContent>
  );
}
