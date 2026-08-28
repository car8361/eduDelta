import sanitizeHtml from "sanitize-html";

export const cleanContent = (content: string) =>
    sanitizeHtml(content, {
        allowedTags: ["h1", "h2", "p", "b", "i", "strong", "em", "ul", "ol", "li", "a", "code"],
        allowedAttributes: {
            a: ["href", "target", "rel"],
        },
        exclusiveFilter: (frame) => frame.tag === "script",
        transformTags: {
            a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
        },
    });

export const strictCleanContent = (content: string) =>
    sanitizeHtml(content, {
        allowedTags: [],
        exclusiveFilter: (frame) => frame.tag === "script",
    });

// Utils/sanitizeHtml.ts

export const sanitizeJsonDeep = (data: any): any => {
    if (typeof data === "string") {
        return cleanContent(data);
    }
    if (Array.isArray(data)) {
        return data.map(item => sanitizeJsonDeep(item));
    }
    if (typeof data === "object" && data !== null) {
        const sanitizedObj: Record<string, any> = {};
        for (const key in data) {
            sanitizedObj[key] = sanitizeJsonDeep(data[key]);
        }
        return sanitizedObj;
    }
    return data;
};