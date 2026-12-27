import { at, defineMigration, patch, set, unset } from "sanity/migrate";

import { projectDescriptionBlocks } from "../../lib/project-description";

export default defineMigration({
    title: "Convert project descriptions to Portable Text",
    documentTypes: ["project"],
    migrate: {
        document({ _id, _rev, description }) {
            if (typeof description !== "string") return;

            const operation = description.trim()
                ? set(projectDescriptionBlocks(description))
                : unset();
            return patch(_id, at("description", operation), { ifRevision: _rev });
        },
    },
});
