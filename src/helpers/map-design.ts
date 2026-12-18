import type { NailData } from "@/interfaces/design";

export const mapDesign = (d: {
  id: string;
  image_url: string;
  title: string;
  description: string;
  shape: string;
  colors: string[];
  designs: string[];
}): NailData => ({
  id: d.id,
  img: d.image_url,
  title: d.title,
  description: d.description,
  shape: d.shape,
  colors: d.colors,
  designs: d.designs,
});