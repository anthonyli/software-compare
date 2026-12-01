# 3D 打印切片分类封面

- 封面：`site/public/categories/3d-print-slicers.svg`。480×260，浅蓝底与稀疏 22px 点阵，白色切片面板、层预览卡、深色线条和轻投影。没有品牌、文字、外部资源；设计说明登记在 `category-cover-spec.json`。
- 用 Inkscape 将新图、`cleaners.svg` 与 `screen-recorders.svg` 并排导出并比较 480px 和 358px 宽度。该渲染器不支持三张原图共有的 `feDropShadow`，因此只在本机比较副本中去掉滤镜引用；用来核对主体、背景和裁切，不声称已验证浏览器阴影。
- 层叠图形和右侧小卡在两种预览尺寸都清楚，留白与原图相近；未出现贴边、裁切或品牌。浏览器用例检查原 SVG 在 1280px 和 390px 页面实际加载及目录可读性。
