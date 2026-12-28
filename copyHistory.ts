import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { argv } from "node:process";
import { join } from "node:path";
import stringify from "json-stable-stringify";

const srcDir = argv[2];
const dstDir = argv[3];
if (!srcDir || !dstDir) {
    throw new Error("Usage: node copyHistory.ts [src] [dst]");
}

if (!existsSync(srcDir)) {
    throw new Error("Error: source dir " + srcDir + " not exist");
}

if (!existsSync(dstDir)) {
    console.log("[DEBUG] creating dstDir", dstDir);
    mkdirSync(dstDir, { recursive: true });
}

for (const file of readdirSync(srcDir, { withFileTypes: true })) {
    if (file.isDirectory()) continue;
    const srcPath = join(srcDir, file.name);
    const dstPath = join(dstDir, file.name);
    const lowerName = file.name.toLowerCase();
    if (lowerName.endsWith(".json")) {
        console.log("[DEBUG] Reformatting json", file.name);
        const data = JSON.parse(readFileSync(srcPath, "utf-8"));
        if (data["^updateTime"]) {
            delete data["^updateTime"];
        }
        writeFileSync(dstPath, stringify(data, {
            space: 1,
        }) as string);
    } else if (lowerName.endsWith(".md")) {
        console.log("[DEBUG] Copying markdown", file.name);
        copyFileSync(srcPath, dstPath);
    }
}
