import {
  labsData,
  type LabCategory,
  type LabDefinition,
  type LabIcon,
  type LabType,
} from "@/src/data/labs";

export type {
  LabCategory,
  LabIcon,
  LabType,
  LabDefinition,
} from "@/src/data/labs";

export type Lab = {
  id: string;
  order: number;
  number: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  longDescription: string;
  url: string;
  icon: LabIcon;
  skills: string[];
  embeddable: boolean;
  accent: string;
  type: LabType;
  category: LabCategory;
  has3D: boolean;
};

const toLab = (lab: LabDefinition): Lab => ({
  id: lab.id,
  order: lab.order,
  number: String(lab.order).padStart(2, "0"),
  name: lab.name,
  shortName: lab.name.replace(/ Lab$/, ""),
  tagline: lab.tagline ?? lab.description,
  description: lab.description,
  longDescription: lab.longDescription ?? lab.description,
  url: lab.url ?? "",
  icon: lab.icon,
  skills: lab.skills ?? [],
  embeddable: lab.type === "embed",
  accent: lab.color,
  type: lab.type,
  category: lab.category,
  has3D: lab.has3D,
});

export const labs: Lab[] = [...labsData]
  .sort((a, b) => a.order - b.order)
  .map(toLab);

export const getLab = (id: string) => labs.find((lab) => lab.id === id);

export const labSlugFromNumber = (value: string | number) =>
  String(value).padStart(2, "0");
