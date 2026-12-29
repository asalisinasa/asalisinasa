export const projectsPath = "/projects/";

export function projectPath(slug: string): string {
  return `${projectsPath}${encodeURIComponent(slug)}/`;
}
