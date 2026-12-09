export type ProjectType = "code" | "3d";

export interface Project {
  id: string;
  title: string;
  subtitle: string | null;
  description: string;
  tech: string;
  github: string | null;
  image: string | null;
  type: ProjectType;
  video: string | null;
}
