import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setCrf(16);
Config.setOverwriteOutput(true);
// ANGLE enables real hardware/WebGL rendering for Three.js 3D scenes on Windows
Config.setChromiumOpenGlRenderer('angle');
// Reuse already-installed local Google Chrome so zero browser download is needed
Config.setBrowserExecutable('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe');
// Generous timeout for heavy 3D GLB + mocap scene initialization
Config.setDelayRenderTimeoutInMilliseconds(90000);
