
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);

        if (e.isDirectory()) {
            // Skip installed dependencies
            if (e.name !== "node_modules") {
                walk(p);
            }
        } else if (p.endsWith(".js")) {
            execFileSync(process.execPath, ["--check", p], {
                stdio: "inherit"
            });

            console.log("OK", p);
        }
    }
}

walk(path.resolve(__dirname, ".."));
