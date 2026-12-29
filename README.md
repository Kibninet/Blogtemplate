# Blogtemplate

由 **[Kibninet](https://github.com/Kibninet)** 设计的极简博客模板。黑白排版、留白和跟随正文滚动的侧注，让长文、公式和代码可以在同一页里读完。

模板支持高度自定义。你可以只改目录层级的名称、首页摘录和文章内容，也可以替换手写标志、调整版心和字体，或单独修改转场、搜索排序与笔记工具。桌面端采用三栏阅读布局，手机端将目录和注释放进抽屉。

## 开始使用

直接打开 `index.html` 即可浏览。完整体验需要用静态服务器加载 C 编译器，麦克风功能需要 HTTPS 或 localhost。

```sh
python -m http.server 8080 --bind 127.0.0.1
```

浏览器打开 `http://127.0.0.1:8080/`。部署时保留仓库内的相对目录结构，无需构建。适合静态托管和子路径部署。

## 自定义入口

| 要改的部分 | 从这里开始 |
| --- | --- |
| 站名、首页摘录、分类、正文与搜索别名 | `content.js` |
| 顶栏标志、开场书写路径 | `index.html` 的 .brand 和 #opening |
| 字体、版心宽度、留白和移动端断点 | `style.css` |
| 搜索分词、权重、类别和每页条数 | `scripts/search.js` |
| 页面过渡、手势和抽屉动效 | `scripts/transition.js`、`scripts/turn.js`、`scripts/sides.js` |

## 填入自己的内容

默认的 `content.js` 只提供空配置。建议在独立部署副本中填写内容，避免将私人资料提交回模板。所有发布的文件都可由读者下载。

| 字段 | 结构 |
| --- | --- |
| `title`、`path` | 站名、目录前两层的标签数组 |
| `quotes` | 每项为 [文字, 作者, 作品, 可选的来源网址]。为空时首页显示站名 |
| `groups` | 每项含 title、aliases 和 chapters。aliases 为可选的检索别名数组 |
| `chapters` | 每项含 title、aliases、intro、sections 和 quick。intro 是引言内容块数组，quick 是速查表的二维数组 |
| `sections` | 每项含 title、aliases、body、summary、notes。summary 用于引用预览 |
| `notes` | 每项含 title、body，可加 solution、choices、answer、exercise |
| `exercises` | 编程练习对象，键对应注释的 exercise 字段 |

`intro`、`body`、`solution` 均接受内容块数组。单个块可以是文本、`{code}`、`{tex}` 或 `{link, text}`。速查表的每个单元格接受单个块。公式采用 KaTeX，代码和文本按纯文本插入。引用的 link 为内部 ID，省略井号。分类、文章、小节依次为 `sN`、`sN-M`、`sN-M-K`，编号从 1 开始。编号按数组位置生成，调整顺序时需同步更新引用，已有书签和笔迹也会跟随编号。

选择题的 choices 是选项文字数组，answer 是从 0 开始的正确选项序号。编程题使用 title、hint、start（初始 C 源码）、cases（每项为输入、预期输出和可选名称组成的数组）和可选 ref（参考实现）。函数题可提供 api、driver、scaffold 和 bodyOnly，具体见 `scripts/lab.js` 的 sourceCode。

## 前端模块

- `render.js` 和 `router.js` 生成目录、正文、侧注、题目列表和速查表，并管理深链接及阅读位置。
- `search.js` 从当前配置生成内存索引，支持别名、分类、公式、多个关键词、键盘选择与分页。按 `/` 或 `Ctrl / Cmd + K` 打开搜索。
- `opening.js`、`transition.js`、`turn.js`、`sides.js` 等负责书写动画、章节手势和抽屉。可在系统设置中开启减少动态效果。
- `reading.js`、`phone.js`、`practice.js`、`ink.js` 提供收藏、续读、错题、笔迹和录音。数据保留在当前浏览器，清理站点数据会移除这些记录。
- `vendor/katex` 提供本地数学排版。`cc.js` 在 Web Worker 中运行 WebAssembly 编译器。第三方许可见 `vendor/katex/LICENSE`、`cc.js` 和 `scripts/glass.js`。

模板没有预置文章、题库和搜索词表，也无需配置账号、数据库或写入接口。
