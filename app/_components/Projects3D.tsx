import Project3D from "./Project3D";
import { getProjectsByType } from "@/app/_lib/projects";

export default function Projects3D() {
  const filteredProjects = getProjectsByType("3d");

  return (
    <div className="mt-4">
      {filteredProjects.map((project) => (
        <Project3D key={project.id} project={project} />
      ))}
    </div>
  );
}
