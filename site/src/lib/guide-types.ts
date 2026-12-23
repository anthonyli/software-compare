// SPDX-License-Identifier: Apache-2.0
type Copy = { zh: string; en: string };

export interface Guide {
  slug: string;
  category: string;
  title: Copy;
  description: Copy;
  intro: Copy;
  topic: Copy;
  shortcut: Copy;
  relatedIds: string[];
  picks: {
    id: string;
    task: Copy;
    how: Copy;
    command?: "gif" | "mp3";
    limit: Copy;
    source: string;
  }[];
}
