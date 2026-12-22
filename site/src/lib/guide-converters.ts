// SPDX-License-Identifier: Apache-2.0
import type { Guide } from './guide-types';

const gifCommand = 'ffmpeg -i "input.mp4" -t 4 -vf "fps=10,scale=480:-1" -loop 0 demo.gif';

export const convertersGuide: Guide = {
  slug: 'video-to-gif-or-mp3',
  category: 'converters',
  title: {
    zh: '视频转 GIF 或 MP3 的两种免费离线方法',
    en: 'How to convert video to GIF or MP3 offline for free',
  },
  description: {
    zh: '用 FFmpeg 把录屏片段做成循环 GIF，或用 Shutter Encoder 将视频里的声音保存为 MP3。两种方法都能在本地完成，无需上传视频。',
    en: 'Try free alternatives to Ezgif and FreeConvert. Turn a screen recording into a GIF with FFmpeg or save its audio as MP3 with Shutter Encoder.',
  },
  intro: {
    zh: '要展示一次点击或拖动，可以把几秒录屏做成 GIF。只想回听讲解，就把声音存为 MP3。想找 Ezgif 或 FreeConvert 的本地替代工具，下面两种方法都无需上传原片。',
    en: 'Looking for a local alternative to Ezgif or FreeConvert? Use a looping GIF to show a click or a drag, or export an MP3 to replay the narration. Both methods keep the recording on your computer.',
  },
  topic: { zh: '视频转换', en: 'Video conversion' },
  relatedIds: ['ffmpeg', 'shutter-encoder'],
  picks: [
    {
      id: 'ffmpeg',
      command: gifCommand,
      task: {
        zh: '把录屏开头的 4 秒做成循环 GIF',
        en: 'Make a four-second looping GIF',
      },
      how: {
        zh: '安装 FFmpeg 后，在视频所在的文件夹打开终端。把命令里的 input.mp4 换成实际文件名，保留双引号。运行后会在当前文件夹生成 demo.gif。',
        en: 'Install FFmpeg and open a terminal in the folder with your video. Replace input.mp4 with your filename, keeping the quotes. Run the command to create demo.gif in that folder.',
      },
      limit: {
        zh: 'GIF 没有声音。示例每秒取 10 帧，宽度为 480 像素。如果小字看不清，试着把 480 改成 720，文件通常也会变大。',
        en: 'GIFs have no sound. This example uses 10 frames per second at 480 pixels wide. If small text is hard to read, try 720 instead of 480 and expect a larger file.',
      },
      source: 'https://ffmpeg.org/ffmpeg-formats.html#gif-2',
    },
    {
      id: 'shutter-encoder',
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
