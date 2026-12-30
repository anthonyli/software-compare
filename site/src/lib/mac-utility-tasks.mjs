// SPDX-License-Identifier: Apache-2.0
// A curated category can describe multiple jobs without inventing extra comparisons.
export const macUtilityTasks = [
  { value: "window", label: "切换窗口", labelEn: "Switch windows", features: ["window_switch"] },
  { value: "menu", label: "整理菜单栏", labelEn: "Organize menu bar", features: ["menu_hide", "menu_search"] },
  { value: "monitor", label: "查看系统状态", labelEn: "Monitor system status", features: ["system_monitor"] },
];

export function macUtilityTaskIds(features) {
  return macUtilityTasks.filter(task => task.features.some(key => {
    const value = features?.[key]?.value;
    return value === "yes" || value === "partial";
  })).map(task => task.value);
}

export const macUtilityRelated = [
  { slug: "mac-window-layouts", label: "窗口布局", labelEn: "Window layouts" },
  { slug: "hardware-system-monitors", label: "硬件与系统监控", labelEn: "Hardware and system monitoring" },
  { slug: "mac-display-controls", label: "显示器控制", labelEn: "Display controls" },
  { slug: "mac-keep-awake", label: "防休眠", labelEn: "Keep awake" },
  { slug: "mac-battery-tools", label: "电池管理", labelEn: "Battery management" },
  { slug: "mac-app-updaters", label: "应用更新", labelEn: "App updates" },
  { slug: "finder-file-moves", label: "Finder 文件移动", labelEn: "Finder file moves" },
  { slug: "batch-file-renamers", label: "批量重命名", labelEn: "Batch renaming" },
];
