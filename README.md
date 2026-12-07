# Kinetic Room

A creative studio with original cinematic scene studies. Requires Node.js 20 or newer for Runway AI. No npm installation is needed.

## Start on Windows

Extract the whole ZIP into a folder, then double-click Start-Kinetic-Room.cmd. Keep the terminal window open. If your browser doesn't open automatically, visit http://127.0.0.1:4862. On other systems run `node server.mjs` in the extracted folder and open the same address.

## Create a shot

Choose a scene study or open Generator. For local previews, choose a built-in frame or upload an image, select an aspect ratio and camera movement, and export. Local video export records up to 120 seconds of camera movement in real time. Keep the tab visible while exporting. The local engine stores your scene direction as a note. Use Chrome or Edge for WebM export. Still export creates a PNG.

For AI shots, open Engine settings and connect a Runway developer API key with credits. Choose Runway AI, pick Text to video, Image to video, or Text to image, and enter your prompt. Generation uses the account tied to your key. The server uses Gen-4.5 for video and Gen-4 Image for stills. No AI model is bundled. Credentials stay in local server memory and are cleared when it closes. A preconfigured RUNWAYML_API_SECRET environment variable also works.

Your exports are stored in this browser at this address. Download the files you want to keep or share before clearing browser data. If you refresh during AI generation, reopen Generator and choose Resume generation. Closing the server also clears any key entered through Engine settings.

## Provider details

[Runway developer portal](https://dev.runwayml.com/) · [API documentation](https://docs.dev.runwayml.com/api/)

## Two-minute films

Open Film builder and choose Two-minute sequence for twelve 10-second scenes. Import images, videos or assets from your library, edit captions and timing, and export a film up to 120 seconds long. Browser export runs in real time, so keep the tab visible. A recorded voice-over becomes the soundtrack; source clips play muted and loop when shorter than their scene.

Match cuts to narration fits scene durations to the recording and moves nearby cuts to quiet gaps. The Malayalam exam reel template includes a question, timed thinking interval, answer reveal and explanation. The timeline saves on this browser. Generated films appear in Asset library.

On desktop, a connected Runway API account can generate the timeline as separate 5s or 10s shots. Each scene has editable direction. The app asks before queuing paid jobs and can resume previously submitted job IDs.

## Malayalam narrated reels

In Film builder, enter a supported topic and day under Malayalam reel maker. Worked lessons cover absorption costing, break-even, unit contribution and material price variance. Choose Review script to edit each spoken line or Create voiced reel to build the portrait timeline immediately. The thinking interval starts after the quiz narration. The export includes the generated voice.

My Malayalam script accepts one scene per line in the form `On-screen title | Malayalam speech`. AI topic planner sends the brief to Google Gemini with a key supplied by the person using the tab. Review generated material before using it for exam teaching.

Arjun and Meera are synthetic Malayalam voices. The first generation downloads the selected Piper voice and its speech engine. Speech is rendered in the browser and cached model files can be reused. The uploaded reference clip is not distributed with the app.

[Arjun voice and model card](https://huggingface.co/rhasspy/piper-voices/tree/main/ml/ml_IN/arjun/medium) · [Meera voice and model card](https://huggingface.co/rhasspy/piper-voices/tree/main/ml/ml_IN/meera/medium) · [Piper browser phonemizer](https://github.com/Mintplex-Labs/piper-tts-web) · [ONNX Runtime](https://onnxruntime.ai/)
