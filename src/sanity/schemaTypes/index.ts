import type { SchemaTypeDefinition } from "sanity";
import { projectType } from "./project";
import { highlightType } from "./highlight";
import { profileType } from "./profile";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [projectType, highlightType, profileType],
};
