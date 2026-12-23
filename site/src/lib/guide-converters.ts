// SPDX-License-Identifier: Apache-2.0
import type { Guide } from './guide-types';

export const convertersGuide: Guide = {
  slug: 'video-to-gif-or-mp3',
  category: 'converters',
  title: {
    zh: '视频转 GIF 或 MP3 的两种免费离线方法',
    en: 'How to convert video to GIF or MP3 offline for free',
  },
  description: {
    zh: '自定义起点、时长和宽度，生成 FFmpeg 视频转 GIF 命令。也可以用 Shutter Encoder 或 FFmpeg 提取 MP3，全程无需上传视频。',
    en: 'Build an FFmpeg command to convert a video clip to GIF, or extract MP3 audio with FFmpeg or Shutter Encoder. No upload required.',
  },
  intro: {
    zh: '要展示一次点击或拖动，可以把几秒录屏做成 GIF。只想回听讲解，就把声音存为 MP3。想找 Ezgif 或 FreeConvert 的本地替代工具，下面两种方法都无需上传原片。',
    en: 'Looking for a local alternative to Ezgif or FreeConvert? Use a looping GIF to show a click or a drag, or export an MP3 to replay the narration. Both methods keep the recording on your computer.',
  },
  shortcut: { zh: "视频转 GIF 或 MP3", en: "Video to GIF or MP3" },
  topic: { zh: '视频转换', en: 'Video conversion' },
  relatedIds: ['ffmpeg', 'shutter-encoder', 'handbrake', 'cloudconvert', 'permute'],
  picks: [
    {
      id: 'ffmpeg',
      command: 'gif',
      task: {
        zh: '将一段录屏做成循环 GIF',
        en: 'Turn a clip into a looping GIF',
      },
      how: {
        zh: '安装 FFmpeg 后，在视频所在的文件夹打开终端。把 MP4 文件的副本命名为 input.mp4。默认取开头 4 秒，运行后在同一文件夹生成 demo.gif。',
        en: 'Install FFmpeg and open a terminal in the folder with your video. Save a copy of your MP4 as input.mp4. The default command saves the first four seconds as demo.gif in that folder.',
      },
      limit: {
        zh: 'GIF 没有声音。每秒取 10 帧。小字看不清时可将宽度调至 720 像素。文件过大时，先缩短时长。',
        en: 'GIFs have no sound. At 10 frames per second, try a width of 720 pixels for small text. Shorten the clip to reduce file size.',
      },
      source: 'https://ffmpeg.org/ffmpeg-formats.html#gif-2',
    },
    {
      id: 'shutter-encoder',
      command: 'mp3',
      task: {
        zh: '用图形界面把视频里的讲解存为 MP3',
        en: 'Save narration as an MP3',
      },
      how: {
        zh: '把视频拖进文件列表，在「选择功能」里选 MP3。将「输出 1」设为电脑上的文件夹，点击「开始功能」。完成后打开 MP3，试听一段有讲解的部分。',
        en: 'Drag the video into the file list. Pick MP3 under Choose function, set Output 1 to a local folder and click Start function. Open the MP3 and play a section with speech.',
      },
      limit: {
        zh: '如果讲解和背景音乐录在同一条音轨里，导出的 MP3 会保留两者。要单独听人声，先查看原录屏有没有独立的麦克风音轨。',
        en: 'If speech and music share a track, the MP3 will contain both. For voice alone, check whether the original recording has a separate microphone track.',
      },
      source: 'https://www.shutterencoder.com/documentation/',
    },
  ],
};
