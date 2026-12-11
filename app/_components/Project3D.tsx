import IframeVideo from "./IframeVideo";
import { Suspense } from "react";
import VideoSkeleton from "./VideoSkeleton";
import type { Project } from "@/app/_types/Project";
import TextExpander from "./TextExpander";
import { PROJECT_DESCRIPTION_WORD_COUNT } from "@/app/_lib/projects";

interface Props {
  project: Project;
}

export default function Project3D({ project }: Props) {
  const { title, subtitle, description, video } = project;

  return (
    <div>
      <hr className="my-6 h-px border-0 bg-accentPink-1" />
      <span className="mt-1 bg-primary-2 text-base font-bold text-accentPink-1">
        {title}
      </span>
      {subtitle && <p className="mt-1 text-base font-bold">{subtitle}</p>}
      <p>
        <TextExpander wordCount={PROJECT_DESCRIPTION_WORD_COUNT}>
          {description}
        </TextExpander>
      </p>
      {video && (
        <Suspense fallback={<VideoSkeleton />}>
          <IframeVideo video={video} title={title} />
        </Suspense>
      )}
    </div>
  );
}
