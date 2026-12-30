import type { SchemaTypeDefinition } from "sanity";

import { navigationFile, navigationPage, navigationUrl } from "./navigation";
import { pageHome } from "./pageHome";
import { profile } from "./profile";
import { project } from "./project";
import { seo } from "./seo";
import { siteSettings } from "./siteSettings";
import { skillGroup } from "./skillGroup";
import { sectionTagGroups } from "./section-tag-groups";
import { sectionWhoami } from "./section-whoami";

export const schemaTypes: SchemaTypeDefinition[] = [
    siteSettings,
    pageHome,
    profile,
    project,
    skillGroup,
    sectionWhoami,
    sectionTagGroups,
    navigationPage,
    navigationUrl,
    navigationFile,
    seo,
];
