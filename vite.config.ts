import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { readFileSync } from "node:fs";
const licenses = [
  "react",
  "react-dom",
  "scheduler",
  "zod",
  "@fontsource-variable/inter",
  "lucide-react",
]
  .map(
    (pkg) =>
      pkg + "\n" + readFileSync("node_modules/" + pkg + "/LICENSE", "utf8"),
  )
  .join("\n\n");
export default defineConfig({
  plugins: [
    viteSingleFile(),
    {
      name: "notices",
      transformIndexHtml(html) {
        return html.replace(
          "</body>",
          () =>
            "<pre hidden>" +
            licenses.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
            "</pre></body>",
        );
      },
    },
  ],
});
