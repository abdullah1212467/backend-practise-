import arcjet, { shield, detectBot } from "@arcjet/node";

const aj = arcjet({
    key: process.env.ARCJET_KEY,

    rules: [
        // Protect against common attacks
        shield({
            mode: "LIVE",
        }),

        // Detect and allow trusted bot categories
        detectBot({
            mode: "LIVE",
            allow: [
                "CATEGORY:TOOL",
                "CATEGORY:SEARCH_ENGINE",
                "CATEGORY:PREVIEW",
                "CATEGORY:MONITOR",
                "CATEGORY:WEBHOOK",
            ],
        }),
    ],
});

export default aj;
