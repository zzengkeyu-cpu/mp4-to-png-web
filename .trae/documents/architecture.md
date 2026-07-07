## 1. 架构设计
```mermaid
graph TD
    A["Frontend (React + Tailwind)"] -->|上传与交互| B["UI Layer"]
    A -->|视频处理| C["FFmpeg.wasm"]
    A -->|打包文件| D["JSZip"]
    B --> C
    C -->|输出 PNG| D
    D -->|生成 ZIP| B
```

## 2. 技术说明
- 前端框架：React@18 + tailwindcss@3 + vite
- 核心依赖：
  - `@ffmpeg/ffmpeg` 与 `@ffmpeg/util` (v0.12+)：用于在浏览器端执行 MP4 转换命令。
  - `jszip`：用于将多张 PNG 序列帧打包为 ZIP 文件。
  - `file-saver`：用于触发 ZIP 文件的下载。
  - `lucide-react`：用于界面图标展示。
- 初始化工具：vite-init (标准 React-TS 模板)

## 3. 路由定义
由于是单页工具应用，只需一个基础路由。

| 路由 | 用途 |
|------|------|
| `/` | 首页工具台（上传、处理、下载均在同一页面完成） |

## 4. API 定义 (无后端)
本项目为纯前端实现，所有视频处理逻辑（FFmpeg）和打包逻辑（JSZip）均在用户的浏览器端完成，不需要后端 API 交互。因此无后端 API 定义。

## 5. 数据流与状态管理
- **状态管理**：使用 React `useState` / `useRef`。
- **核心状态**：
  - `file`: 用户上传的 MP4 文件对象。
  - `status`: 当前所处阶段 (`idle` | `loading_ffmpeg` | `processing` | `zipping` | `done`)。
  - `progress`: 转换进度 (0-100)。
  - `fps`: 用户设置的帧率参数。

## 6. 特别技术限制与说明
- **跨域与 SharedArrayBuffer**：FFmpeg.wasm 依赖于 SharedArrayBuffer。如果在没有 `Cross-Origin-Opener-Policy` 和 `Cross-Origin-Embedder-Policy` 响应头的普通服务器上运行，需使用 FFmpeg.wasm 的单线程核心（`@ffmpeg/core` 的非 mt 版本），以确保工具能够在任意静态托管平台上运行。
- **内存限制**：浏览器内存有限，处理超大视频可能会崩溃。需在界面提示用户上传合理的短视频进行序列帧提取。
- **命名补零逻辑**：FFmpeg 输出的帧可以通过类似 `%03d.png` 的参数实现 `000.png, 001.png` 的命名规则，需要在执行命令时精确配置。
