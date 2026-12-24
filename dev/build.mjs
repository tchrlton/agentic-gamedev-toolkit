import { execFileSync } from "node:child_process";
import { lstatSync, mkdirSync } from "node:fs";
mkdirSync(".build", {recursive:true});
if (!lstatSync(".build").isDirectory()) throw Error("Expected a local build directory");
const binary = process.platform === "win32" ? "timing.exe" : "timing";
execFileSync("rustc", ["--edition=2024","-O","native/timing.rs","-o",".build/"+binary],{stdio:"inherit"});
