import type { NailData } from "@/interfaces/design";

export interface DesignRow {
    id: string;
    image_url: string;
    title: string;
    description: string;
    shape: string;
    colors: string[];
    designs: string[];
}

export const mapDesign = (d: DesignRow): NailData => ({
    id: d.id,
    img: d.image_url,
    title: d.title,
    description: d.description,
    shape: d.shape,
    colors: d.colors,
    designs: d.designs,
});
