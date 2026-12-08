/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// Render with the machine's Chrome and a WebGL-capable backend (needed for the 3D characters).
Config.setBrowserExecutable("/usr/bin/google-chrome");
Config.setChromiumOpenGlRenderer("angle");
// Concurrency 2 on this 2-CPU machine produced ~12% corrupted (tiled) frames. 1 is clean and just as fast.
Config.setConcurrency(1);
