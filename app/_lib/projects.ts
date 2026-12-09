import projects from "@/data/projects.json";
import type { Project, ProjectType } from "@/app/_types/Project";

// JSON-Import typisiert `type` nur als string, daher die Zuweisung auf den Domänentyp.
const allProjects = projects as Project[];

export const PROJECT_DESCRIPTION_WORD_COUNT = 30;

export function getProjectsByType(type: ProjectType): Project[] {
  return allProjects.filter((project) => project.type === type);
}
