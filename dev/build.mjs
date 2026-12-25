import { execFileSync } from "node:child_process";
import { lstatSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, join } from "node:path";
mkdirSync(".build", {recursive:true});
if (!lstatSync(".build").isDirectory()) throw Error("Expected a local build directory");
// rustup installs here, but shells opened before the install or without a profile miss it.
process.env.PATH += delimiter + join(process.env.CARGO_HOME || join(homedir(), ".cargo"), "bin");
const binary = process.platform === "win32" ? "timing.exe" : "timing";
execFileSync("rustc", ["--edition=2024","-O","native/timing.rs","-o",".build/"+binary],{stdio:"inherit"});
