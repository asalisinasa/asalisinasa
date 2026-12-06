export function projectDescriptionBlocks(text: string) {
    return [
        {
            _key: "description",
            _type: "block",
            style: "normal",
            markDefs: [],
            children: [{ _key: "text", _type: "span", text, marks: [] }],
        },
    ];
}
