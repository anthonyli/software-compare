// SPDX-License-Identifier: Apache-2.0
// Only numeric choices enter the command. The file stays with the reader.
export function gifCommand(start = 0, duration = 4, width = 480) {
  if (!Number.isSafeInteger(start) || start < 0 || start > 86400 ||
      ![2, 4, 6, 8].includes(duration) || ![320, 480, 720].includes(width)) {
    throw new RangeError("Invalid GIF settings");
  }
  const filter = `fps=10,scale=${width}:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse`;
  return `ffmpeg -n -ss ${start} -t ${duration} -i "input.mp4" -vf "${filter}" -loop 0 demo.gif`;
}

export const mp3Command = 'ffmpeg -n -i "input.mp4" -map 0:a:0 -vn -c:a libmp3lame -q:a 2 audio.mp3';
