import { robotoMono } from "@/app/_components/fonts";
import Image from "next/image";
import type { Project } from "@/app/_types/Project";
import TextExpander from "./TextExpander";
import IconLink from "./IconLink";
import { PROJECT_DESCRIPTION_WORD_COUNT } from "@/app/_lib/projects";

interface Props {
  project: Project;
}

export default function Project({ project }: Props) {
  const { title, description, image, tech, github } = project;

  const techArray = tech.split(",");

  return (
    <div className="bg-primary-5">
      <div className="flex h-full w-full flex-col border border-accentPink-1 p-2">
        <span className="w-full rounded-xs bg-primary-2 px-1 font-bold text-accentPink-1 lowercase">
          {title}
        </span>
        <div className="flex flex-col">
          <p className={`${robotoMono.className} pt-2`}>
            <TextExpander wordCount={PROJECT_DESCRIPTION_WORD_COUNT}>
              {description}
            </TextExpander>
          </p>
          {image && (
            <Image
              src={image}
              width={150}
              height={100}
              alt={title}
              quality={66}
              className="mx-auto mt-4 rounded-3xl shadow-xs shadow-primary-2"
            />
          )}
        </div>
        <span className="mt-4 block rounded-xs bg-primary-2 px-1 font-bold text-accentPink-1">
          tech stack
        </span>
        <p className={`${robotoMono.className} flex flex-wrap gap-1 py-1`}>
          {techArray.map((tech) => (
            <span className="rounded-xs bg-primary-2 px-1 text-xs" key={tech}>
              {tech}
            </span>
          ))}
        </p>
        {github && (
          <div className="pt-2">
            <IconLink
              href={github}
              icon="github"
              label={`${title} on GitHub`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
