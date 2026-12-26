import { revalidatePath } from "next/cache";

export function revalidateSitePages(extraPaths: string[] = []): void {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/properties");
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  for (const p of extraPaths) {
    if (p) revalidatePath(p);
  }
}
