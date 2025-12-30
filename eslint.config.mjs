import js from "@eslint/js";
import json from "@eslint/json";
import markdown from "@eslint/markdown";
import { defineConfig, globalIgnores } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier/flat";
import globals from "globals";
import tseslint from "typescript-eslint";
const ignores = [
    // Dependencies
    "**/node_modules",
    // Lock files
    "**/pnpm-lock.yaml",
    "**/package-lock.json",
    "**/yarn.lock",
    // Build outputs
    "**/dist",
    // Config files
    "**/eslint.config.mts",
    "**/prettier.config.mts",
    // IDE and editor
    "**/.vscode",
    // Test files
    "**/*.spec.ts",
    // System and log files
    "**/*.log",
    "**/.DS_Store",
];
export default defineConfig([
    globalIgnores(ignores),
    {
        files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
        plugins: { js },
        extends: [js.configs.recommended],
        languageOptions: {
            globals: {
                ...globals.node,
            },
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
    },
    tseslint.configs.recommendedTypeChecked,
    eslintConfigPrettier,
    {
        files: ["**/*.json"],
        plugins: { json },
        language: "json/json",
        extends: [json.configs.recommended],
    },
    {
        files: ["**/*.jsonc"],
        plugins: { json },
        language: "json/jsonc",
        extends: [json.configs.recommended],
    },
    {
        files: ["**/*.json5"],
        plugins: { json },
        language: "json/json5",
        extends: [json.configs.recommended],
    },
    {
        files: ["**/*.md"],
        plugins: { markdown },
        language: "markdown/gfm",
        extends: [markdown.configs.recommended],
    },
]);
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZXNsaW50LmNvbmZpZy5tanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyJlc2xpbnQuY29uZmlnLm10cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsTUFBTSxZQUFZLENBQUM7QUFDNUIsT0FBTyxJQUFJLE1BQU0sY0FBYyxDQUFDO0FBQ2hDLE9BQU8sUUFBUSxNQUFNLGtCQUFrQixDQUFDO0FBQ3hDLE9BQU8sRUFBRSxZQUFZLEVBQUUsYUFBYSxFQUFFLE1BQU0sZUFBZSxDQUFDO0FBQzVELE9BQU8sb0JBQW9CLE1BQU0sNkJBQTZCLENBQUM7QUFDL0QsT0FBTyxPQUFPLE1BQU0sU0FBUyxDQUFDO0FBQzlCLE9BQU8sUUFBUSxNQUFNLG1CQUFtQixDQUFDO0FBRXpDLE1BQU0sT0FBTyxHQUFHO0lBQ2QsZUFBZTtJQUNmLGlCQUFpQjtJQUVqQixhQUFhO0lBQ2IsbUJBQW1CO0lBQ25CLHNCQUFzQjtJQUN0QixjQUFjO0lBRWQsZ0JBQWdCO0lBQ2hCLFNBQVM7SUFFVCxlQUFlO0lBQ2Ysc0JBQXNCO0lBQ3RCLHdCQUF3QjtJQUV4QixpQkFBaUI7SUFDakIsWUFBWTtJQUVaLGFBQWE7SUFDYixjQUFjO0lBRWQsdUJBQXVCO0lBQ3ZCLFVBQVU7SUFDVixjQUFjO0NBQ2YsQ0FBQztBQUVGLGVBQWUsWUFBWSxDQUFDO0lBQzFCLGFBQWEsQ0FBQyxPQUFPLENBQUM7SUFDdEI7UUFDRSxLQUFLLEVBQUUsQ0FBQyw4QkFBOEIsQ0FBQztRQUN2QyxPQUFPLEVBQUUsRUFBRSxFQUFFLEVBQUU7UUFDZixPQUFPLEVBQUUsQ0FBQyxFQUFFLENBQUMsT0FBTyxDQUFDLFdBQVcsQ0FBQztRQUNqQyxlQUFlLEVBQUU7WUFDZixPQUFPLEVBQUU7Z0JBQ1AsR0FBRyxPQUFPLENBQUMsSUFBSTthQUNoQjtZQUNELGFBQWEsRUFBRTtnQkFDYixjQUFjLEVBQUUsSUFBSTtnQkFDcEIsZUFBZSxFQUFFLE1BQU0sQ0FBQyxJQUFJLENBQUMsT0FBTzthQUNyQztTQUNGO0tBQ0Y7SUFDRCxRQUFRLENBQUMsT0FBTyxDQUFDLHNCQUFzQjtJQUN2QyxvQkFBb0I7SUFDcEI7UUFDRSxLQUFLLEVBQUUsQ0FBQyxXQUFXLENBQUM7UUFDcEIsT0FBTyxFQUFFLEVBQUUsSUFBSSxFQUFFO1FBQ2pCLFFBQVEsRUFBRSxXQUFXO1FBQ3JCLE9BQU8sRUFBRSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsV0FBVyxDQUFDO0tBQ3BDO0lBQ0Q7UUFDRSxLQUFLLEVBQUUsQ0FBQyxZQUFZLENBQUM7UUFDckIsT0FBTyxFQUFFLEVBQUUsSUFBSSxFQUFFO1FBQ2pCLFFBQVEsRUFBRSxZQUFZO1FBQ3RCLE9BQU8sRUFBRSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsV0FBVyxDQUFDO0tBQ3BDO0lBQ0Q7UUFDRSxLQUFLLEVBQUUsQ0FBQyxZQUFZLENBQUM7UUFDckIsT0FBTyxFQUFFLEVBQUUsSUFBSSxFQUFFO1FBQ2pCLFFBQVEsRUFBRSxZQUFZO1FBQ3RCLE9BQU8sRUFBRSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsV0FBVyxDQUFDO0tBQ3BDO0lBQ0Q7UUFDRSxLQUFLLEVBQUUsQ0FBQyxTQUFTLENBQUM7UUFDbEIsT0FBTyxFQUFFLEVBQUUsUUFBUSxFQUFFO1FBQ3JCLFFBQVEsRUFBRSxjQUFjO1FBQ3hCLE9BQU8sRUFBRSxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsV0FBVyxDQUFDO0tBQ3hDO0NBQ0YsQ0FBQyxDQUFDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IGpzIGZyb20gXCJAZXNsaW50L2pzXCI7XG5pbXBvcnQganNvbiBmcm9tIFwiQGVzbGludC9qc29uXCI7XG5pbXBvcnQgbWFya2Rvd24gZnJvbSBcIkBlc2xpbnQvbWFya2Rvd25cIjtcbmltcG9ydCB7IGRlZmluZUNvbmZpZywgZ2xvYmFsSWdub3JlcyB9IGZyb20gXCJlc2xpbnQvY29uZmlnXCI7XG5pbXBvcnQgZXNsaW50Q29uZmlnUHJldHRpZXIgZnJvbSBcImVzbGludC1jb25maWctcHJldHRpZXIvZmxhdFwiO1xuaW1wb3J0IGdsb2JhbHMgZnJvbSBcImdsb2JhbHNcIjtcbmltcG9ydCB0c2VzbGludCBmcm9tIFwidHlwZXNjcmlwdC1lc2xpbnRcIjtcblxuY29uc3QgaWdub3JlcyA9IFtcbiAgLy8gRGVwZW5kZW5jaWVzXG4gIFwiKiovbm9kZV9tb2R1bGVzXCIsXG5cbiAgLy8gTG9jayBmaWxlc1xuICBcIioqL3BucG0tbG9jay55YW1sXCIsXG4gIFwiKiovcGFja2FnZS1sb2NrLmpzb25cIixcbiAgXCIqKi95YXJuLmxvY2tcIixcblxuICAvLyBCdWlsZCBvdXRwdXRzXG4gIFwiKiovZGlzdFwiLFxuXG4gIC8vIENvbmZpZyBmaWxlc1xuICBcIioqL2VzbGludC5jb25maWcubXRzXCIsXG4gIFwiKiovcHJldHRpZXIuY29uZmlnLm10c1wiLFxuXG4gIC8vIElERSBhbmQgZWRpdG9yXG4gIFwiKiovLnZzY29kZVwiLFxuXG4gIC8vIFRlc3QgZmlsZXNcbiAgXCIqKi8qLnNwZWMudHNcIixcblxuICAvLyBTeXN0ZW0gYW5kIGxvZyBmaWxlc1xuICBcIioqLyoubG9nXCIsXG4gIFwiKiovLkRTX1N0b3JlXCIsXG5dO1xuXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoW1xuICBnbG9iYWxJZ25vcmVzKGlnbm9yZXMpLFxuICB7XG4gICAgZmlsZXM6IFtcIioqLyoue2pzLG1qcyxjanMsdHMsbXRzLGN0c31cIl0sXG4gICAgcGx1Z2luczogeyBqcyB9LFxuICAgIGV4dGVuZHM6IFtqcy5jb25maWdzLnJlY29tbWVuZGVkXSxcbiAgICBsYW5ndWFnZU9wdGlvbnM6IHtcbiAgICAgIGdsb2JhbHM6IHtcbiAgICAgICAgLi4uZ2xvYmFscy5ub2RlLFxuICAgICAgfSxcbiAgICAgIHBhcnNlck9wdGlvbnM6IHtcbiAgICAgICAgcHJvamVjdFNlcnZpY2U6IHRydWUsXG4gICAgICAgIHRzY29uZmlnUm9vdERpcjogaW1wb3J0Lm1ldGEuZGlybmFtZSxcbiAgICAgIH0sXG4gICAgfSxcbiAgfSxcbiAgdHNlc2xpbnQuY29uZmlncy5yZWNvbW1lbmRlZFR5cGVDaGVja2VkLFxuICBlc2xpbnRDb25maWdQcmV0dGllcixcbiAge1xuICAgIGZpbGVzOiBbXCIqKi8qLmpzb25cIl0sXG4gICAgcGx1Z2luczogeyBqc29uIH0sXG4gICAgbGFuZ3VhZ2U6IFwianNvbi9qc29uXCIsXG4gICAgZXh0ZW5kczogW2pzb24uY29uZmlncy5yZWNvbW1lbmRlZF0sXG4gIH0sXG4gIHtcbiAgICBmaWxlczogW1wiKiovKi5qc29uY1wiXSxcbiAgICBwbHVnaW5zOiB7IGpzb24gfSxcbiAgICBsYW5ndWFnZTogXCJqc29uL2pzb25jXCIsXG4gICAgZXh0ZW5kczogW2pzb24uY29uZmlncy5yZWNvbW1lbmRlZF0sXG4gIH0sXG4gIHtcbiAgICBmaWxlczogW1wiKiovKi5qc29uNVwiXSxcbiAgICBwbHVnaW5zOiB7IGpzb24gfSxcbiAgICBsYW5ndWFnZTogXCJqc29uL2pzb241XCIsXG4gICAgZXh0ZW5kczogW2pzb24uY29uZmlncy5yZWNvbW1lbmRlZF0sXG4gIH0sXG4gIHtcbiAgICBmaWxlczogW1wiKiovKi5tZFwiXSxcbiAgICBwbHVnaW5zOiB7IG1hcmtkb3duIH0sXG4gICAgbGFuZ3VhZ2U6IFwibWFya2Rvd24vZ2ZtXCIsXG4gICAgZXh0ZW5kczogW21hcmtkb3duLmNvbmZpZ3MucmVjb21tZW5kZWRdLFxuICB9LFxuXSk7XG4iXX0=