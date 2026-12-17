# Vime Releases — 公开分发镜像

Vime 是一款**跨平台智能语音输入法**：说完即得可直接使用的文字，同时带一套完整的中文拼音键盘。主仓 [`imkida/V_IME_Android`](https://github.com/imkida/V_IME_Android) 为私有源码仓；本仓库作为对外分发的只读公开镜像，承载各平台安装包、更新检查 manifest、端侧模型清单、macOS Sparkle appcast，以及 GitHub Release 资产入口。

客户端源码、签名密钥、客户端构建脚本和私有配置不进入本仓。本仓发布可公开访问的构建产物索引和发布说明；可公开恢复的官网源码保存在 `website/macos/`，与 Pages 的 `/docs` 发布目录分开。

> **命名口径**：用户可见的品牌名统一写作 `Vime`。仓库名 `V_IME_releases`、路径、GitHub URL、
> 已发布资产文件名（`V_IME-vX.Y.Z-*.apk` 等）、schema 常量属于技术标识，保持原样不改名。

### 两种拼写各自的适用范围

`Vime` 与 `VIME` **并存是有意的，不要为了统一而互扫**：

| 拼写 | 用在哪里 | 举例 |
|---|---|---|
| `Vime` | 用户可见的品牌与文案 | 公开页标题与正文、README 叙述、下载页与隐私/支持页 |
| `VIME` | 生产调用与既有约定，**保持现状** | `macos/manifest.json` 的 `title`、Sparkle appcast 的 `<title>` 与发布说明正文、历史 release note |
| `V_IME` / `V-IME` | 技术标识 | 仓库名、路径、URL、已发布资产文件名、环境变量、代码符号 |

两条硬约束：

- **不要**把生产/约定制品里的 `VIME` 改成 `Vime`。appcast 的正文在 EdDSA 签名覆盖范围内（见文件末尾 `length:`），改字符串会直接作废签名，必须走 `generate-macos-sparkle-appcast.sh` 重签；`manifest.json` 的 `title` 虽不受签名保护，但改动会让 OSS 与 GitHub 两份副本分叉，须配合同步脚本一起走。
- **不要**把用户可见文案里的 `Vime` 改回 `VIME`。品牌 canonical 见 Product 仓 `docs/product/brand-naming.md`（2026-08-30 裁定）。

## 仓库职责

- GitHub Releases 至少保留最近两个 macOS 公测版，作为安装包备用下载源。
- macOS 主下载可使用 `cn-shanghai` OSS 默认 HTTPS 域名；canonical manifest 不绑定具体云厂商字段，只记录公开 HTTPS URL。
- Git 文件存放 manifest、appcast、schema、发布规范和公开说明。
- 每个平台使用独立 tag 命名空间，避免版本号冲突。
- 每个公开下载资产必须提供 SHA-256 校验信息；有平台签名体系时同步记录签名证书或更新框架要求的签名元数据。

### 什么不进这个仓（公开仓边界）

本仓是公开只读镜像。判断标准：**这个东西需要凭证或私有上下文才能生成、执行或维护吗？**需要就不进。

- 安装包本体一律走 GitHub Release asset 或 OSS，不进 Git 历史。仓库体积应保持在索引量级；历史上 `macos/0.5.0`、`macos/0.6.0` 曾把 DMG/ZIP 提交进仓（26.7 MB），已从 HEAD 移除，对应资产仍在 Release `macos-v0.5.0` / `macos-v0.6.0`。
- 客户端源码、构建脚本、发布 lane 脚本、签名与公证配置、Sparkle 私钥、OSS 上传脚本与凭证。
- 内部交接材料：候选包验证记录、设备 smoke 数据、排查过程、私有仓 commit 引用。公开页只保留用户可读的发布说明。
- 该原则与仓库首段的客户端边界一致；`scripts/` 下只放**发布控制文件的生成与校验**工具，不放上行到 OSS / Release 的脚本——那些属于客户端仓的发布 lane。

用户已要求官网随发布自动同步；官网静态镜像是上述脚本边界的限定例外：`.github/workflows/website-sync.yml` 和 `scripts/sync-website-oss.py` 仅同步本仓已公开的官网页面及资源，不发布客户端、安装包或签名更新控制文件。GitHub 通过 OIDC 获取仅限官网对象的短期权限，不保存长期阿里云密钥；角色标识保存在仓库变量中，凭据、证书和私有配置不进 Git。

## 目录结构

```text
V_IME_releases/
├── README.md
├── package.json
├── android/
│   ├── manifest.json               # Android OTA 渠道清单（release / debug）
│   └── local-asr-models.json       # 端侧语音识别模型清单（按需下载）
├── macos/
│   └── manifest.json               # 安装包本体走 Release asset / OSS，不进 Git
├── website/macos/                 # Recoverable website source, lock and display tests
├── docs/
│   ├── android/
│   │   └── index.html              # Android 下载单页，下载数据由 android/manifest.json 同步
│   ├── macos/
│   │   ├── index.html              # macOS 公测下载与更新说明页
│   │   ├── assets/                 # 该页构建产物（含内置 manifest 快照）
│   │   ├── release.json            # 官网同源清单，由 macos/manifest.json 同步生成
│   │   └── beta/appcast.xml        # Sparkle appcast
│   ├── privacy/
│   │   └── index.html              # App Store 隐私政策页面
│   └── support/
│       └── index.html              # App Store 支持页面
├── schema/
│   └── release-manifest.schema.json
└── scripts/
    ├── update-manifest.mjs         # 无外部依赖的 manifest 更新脚本
    ├── sync-download-page.mjs      # 同步官网清单、内置快照及下载链接（npm run release:page）
    └── test-*.mjs                  # 上述工具的断言（npm test）
```

上表是**实际存在的路径**。iOS / Windows / HarmonyOS 尚未接入，因此没有对应目录；首次发布该平台时再创建，不预先占位。

## Release 命名

各平台版本号独立递增，不强制对齐。tag 始终带平台前缀。

| 平台 | tag 形态 | 当前状态 | 主要资产 |
|---|---|---|---|
| Android | `android-vX.Y.Z` | 正在使用：`release` 与 `debug` 双渠道 | `.apk` |
| macOS | `macos-vX.Y.Z` | 正在使用：公开公测 + Sparkle 自动更新 | `.dmg` / `.zip` / Sparkle appcast |
| iOS | `ios-vX.Y.Z` | 未接入 manifest：走 App Store Connect / TestFlight；公开隐私政策与支持页已在本仓发布 | 后续记录 Store / TestFlight 元数据 |
| Windows | `windows-vX.Y.Z` | 未接入本仓 | `.exe` / `.msi` / `.msix` |
| HarmonyOS | `harmonyos-vX.Y.Z` | 未接入本仓 | `.hap` 或商店分发元数据 |

各渠道的当前版本以 manifest 为准，README 不重复记录版本号（历史上这里写过核验日期，每次发版都会过期）：Android 见 [`android/manifest.json`](android/manifest.json)，macOS 见 [`macos/manifest.json`](macos/manifest.json)。

二进制资产命名（历史命名规则，不随品牌写法变化）：

```text
V_IME-vX.Y.Z-<channel>.<ext>
V_IME-vX.Y.Z-<channel>-<arch>.<ext>
```

示例：

```text
V_IME-v1.6.0-release.apk
V_IME-v1.7.0-dogfood.18-debug.apk
V_IME-1.6.0-2026092722-macos.dmg
```

macOS 资产不带 `v` 前缀（`V_IME-<version>-<build>-macos.<ext>`），这是已发布资产的既有命名，不随本节的 generic 规则改动。

## Manifest 规范

平台 manifest 应尽量遵循 [`schema/release-manifest.schema.json`](schema/release-manifest.schema.json)。当前 schema 的 `formatVersion` 为 `1`。

通用字段：

| 字段 | 说明 |
|---|---|
| `formatVersion` | manifest 格式版本，当前固定为 `1` |
| `generatedAt` | 生成时间，ISO-8601 UTC 时间 |
| `platform` | 平台名：`android` / `macos` / `windows` / `ios` / `harmonyos` |
| `packageName` / `bundleId` / `appId` | 平台应用标识 |
| `channels` | 发布渠道对象 |

推荐渠道：

| 渠道 | 用途 |
|---|---|
| `stable` | 面向普通用户的稳定版本 |
| `beta` | 面向公开测试的预发布版本 |
| `debug` / `dev` | 面向开发者的自测版本 |

Android 当前客户端已经使用 `release` 和 `debug` 渠道名；为了兼容已发布版本，Android manifest 继续保留这两个渠道。新平台优先使用 `stable` / `beta` / `dev`。

每个渠道至少应包含：

- `versionName`
- `title`
- `summary`
- `releaseUrl`
- `mandatory`
- 至少一种下载入口：`assets`、`downloadUrl` + `sha256`、`apkUrl` + `apkSha256`、`appcastUrl` 或 `storeUrl`

## 发布脚本

本仓提供无外部依赖的 manifest 更新脚本：

```text
npm run release:manifest -- --help
```

Android 发布示例：

```text
npm run release:manifest -- \
  --platform android \
  --channel release \
  --version-name 1.6.1 \
  --version-code 139 \
  --title "v1.6.1 - 修复说明" \
  --summary "本次更新摘要" \
  --tag android-v1.6.1 \
  --asset /path/to/V_IME-v1.6.1-release.apk \
  --apk-oss-url https://vimebot.com/downloads/android/1.6.1/139/V_IME-v1.6.1-release.apk \
  --certificate-sha256 <release-certificate-sha256> \
  --min-supported-version-code 1
```

脚本会自动计算本地资产的 SHA-256 和文件大小。默认生成 GitHub Release asset URL；非 Android 平台传入 `--asset-url-base` 时，主 URL 使用该 HTTPS 前缀，并把同 tag 的 GitHub asset 记录为 `mirrorUrl`。Android 还要求 `--apk-oss-url`：网站使用已核验的 OSS 镜像作为主下载、`apkUrl` 作为 GitHub 备用，二者共用 `apkSha256`；App 仍读取原有 `apkUrl`。其他平台会写入 `assets` 数组。

Windows 多安装器示例：

```text
npm run release:manifest -- \
  --platform windows \
  --channel stable \
  --version-name 1.4.0 \
  --title "v1.4.0 - Windows 首版" \
  --summary "Windows 稳定版首次公开发布" \
  --tag windows-v1.4.0 \
  --asset /path/to/V_IME-v1.4.0-stable-x64.msi \
  --installer-type msi \
  --arch x64 \
  --certificate-sha256 <code-signing-certificate-sha256>
```

如果同一个版本要追加 `exe`、`arm64` 等资产，使用 `--asset-mode append`。发布前可加 `--dry-run` 查看将写入的 manifest。

## Android 发布

Android App 设置页「检查更新」会 fetch：

```text
https://raw.githubusercontent.com/imkida/V_IME_releases/main/android/manifest.json
```

安装包以 GitHub Release asset 形式发布，tag 命名规则为 `android-vX.Y.Z`。

| 用途 | 资产命名 | 说明 |
|---|---|---|
| 公开用户 stable 安装 | `V_IME-vX.Y.Z-release.apk` | 使用长期 release keystore 签名 |
| 公开用户尝鲜 / 开发者自测 | `V_IME-vX.Y.Z-dogfood.N-debug.apk` | Debug 签名；`N` 为同一版本内的自增序号（如 `1.7.0-dogfood.18`）。不要与 Release 包混装 |

`debug` 渠道不是「内部包」：完整键盘、端侧语音识别这类新形态会先在 debug 渠道对公开用户开放，稳定后再进 `release` 渠道。两个渠道各自独立递增，`release` 通常滞后于 `debug`。

同包名不同签名不可在同一台设备共存。Debug 和 Release 都使用 `applicationId = com.vime.android`，但签名指纹不同；强行覆盖会被系统拒绝，部分系统安装器会引导卸载重装，导致 DataStore、历史记录、用户词库与 Android Keystore 中的 API Key 全部丢失。

需要在 Debug 与 Release 之间切换时，先用 App 内「配置导出」备份，再卸载重装并重新导入。

官网 Android 单页 `docs/android/index.html` 的版本、下载地址与 SHA-256 来自同一份 `android/manifest.json`：`npm run release:manifest -- --platform android ...` 写入清单后自动刷新该页，不需要第二条命令；直接修改清单后用 `npm run release:page` 同步，`-- --check` 发现漂移时失败。

官网两个渠道的主下载均使用 `apkOssUrl`，并显式保留 `apkUrl` 的 GitHub 备用链接。APK 复用官网已备案且自动续期的 `vimebot.com` 自定义域名（OSS 默认域名禁止公开分发 APK），对象位于既有杭州官网桶 `vime-official-site-cn-hangzhou` 的独立 `downloads/android/<versionName>/<versionCode>/<apkName>` 路径，生成及检查会拒绝版本不匹配的主备地址。发布顺序为：私有 Android 发布入口上传并核验同一 APK 的 OSS 镜像 → 将已验证地址传给 `release:manifest --apk-oss-url` → 提交清单与自动生成页面 → main 的现有 Website sync 自动发布并逐文件核对四个域名。上传工具及凭据仍留在私有发布入口，官网 OIDC 角色不增加安装包权限。

现有 Release 300 / Debug 333 的 App 内检查更新仍为 GitHub 单源（清单与 APK），不会识别官网的 `apkOssUrl` 或自动切换下载源；本次官网分发调整不改变已安装 App 的行为。

支持主备更新的新 App 使用 `https://vimebot.com/android/manifest.json` 为主、GitHub raw 为备，APK 仍由
`apkOssUrl` / `apkUrl` 提供同一版本的主备地址。此目录的公开 JSON 由同一次 `release:page`
从 canonical `android/manifest.json` 按字节生成，现有 Website sync 负责发布及四域名读回；
新清单对象必须先单独授权官网发布角色对 `acs:oss:*:*:vime-official-site-cn-hangzhou/android/manifest.json`
执行原有 `oss:GetObject`、`oss:PutObject`、`oss:PutObjectAcl` 三动作，不能放宽整个目录或桶。
清单镜像的部署与 Android 新版本发布独立；旧 App 不会因官网同步而自动获得新的更新策略。

## Android 端侧语音模型分发

Android 的端侧语音识别运行时随安装包分发（**仅 arm64**），**识别模型不进包**，由 App 按需下载。

> **目前仅 `debug` 渠道。** 首个内含该运行时的包是 `1.7.0-dogfood.9` / versionCode 167；
> 清单里的模型条目也带 `minVersionCode` 门控。`release` 渠道当前停在 versionCode 138，
> **不含**端侧运行时，稳定渠道用户装到的包没有这项能力。

模型清单：

```text
android/local-asr-models.json
```

清单记录每个模型的 `downloadUrl`、`fallbackDownloadUrl`、`archiveSha256`、逐文件 `fileSha256`、`archiveBytes`（**压缩包字节数，不是解压后大小**；清单没有解压体积字段）、`minVersionCode` 与建议网络类型。

**主备托管方向相反，避免单点**：

| 资源 | 主源 | 备源 |
|---|---|---|
| 模型压缩包 | 阿里云 OSS | GitHub Release（tag `models-local-asr-v1`） |
| 模型清单 | GitHub raw | 阿里云 OSS |

模型体积较大（当前基线约 159 MB），清单里标注 `recommendedNetwork: wifi`。清单由主仓的发布工具生成后同步到本仓，不用 `release:manifest` 脚本维护。

## macOS 发布

macOS 优先使用 Sparkle 作为更新通道。当前 macOS beta manifest 位于：

```text
macos/manifest.json
```

发布前必须确认：

- App 使用 Developer ID 签名。
- 安装包完成 notarization。
- Sparkle enclosure 包含下载 URL、版本号、文件长度、EdDSA 签名和最低系统版本。
- `macos/manifest.json` 保留 GitHub Release tag 兼容入口，主资产可指向 OSS，并记录同字节 GitHub 备用地址和校验信息。
- Sparkle appcast URL 保持 GitHub Pages，不随资产托管位置变化；必须先验证 OSS 与 GitHub ZIP 字节一致，再发布 appcast。

macOS 公测下载、使用引导与更新说明页面：

```text
https://imkida.github.io/V_IME_releases/macos/
```

官网镜像使用同一份 `docs/` 静态产物：网页从各自站点的 `./release.json` 读取版本信息，不依赖 GitHub raw。现有 `npm run release:manifest -- --platform macos --channel beta ...` 在写入本仓正式清单后自动刷新官网公开 JSON、页面内置快照、无脚本下载链接和源码快照；`--dry-run` 不写页面。快照内容变化时生成新的脚本 URL，保留旧脚本，避免 immutable 缓存继续提供旧版本。发布前的 `npm run release:page -- --check` 发现漂移时返回失败；直接修改清单或重建页面时，仍使用 `npm run release:page` 修复实际差异。

`docs/CNAME` 是 GitHub Pages 的域名绑定文件；其他静态托管使用其自身域名配置。官网镜像不改变 App 使用的 manifest、签名 appcast 或安装包地址。

## Windows 发布

Windows 客户端是 Vime 的原始实现，目前已停更，本仓尚未接入其资产。若后续恢复发布，manifest 应区分安装器类型和架构：

- `installerType`: `exe` / `msi` / `msix`
- `arch`: `x64` / `arm64` / `x86`
- `certificateSha256`: 代码签名证书 SHA-256 指纹
- `minSystemVersion`: 最低 Windows 版本

如果同一版本同时发布多种安装器，优先使用 `assets` 数组表达。

## iOS 发布

iOS 走 App Store Connect / TestFlight，`.ipa` 不作为公开下载包镜像到本仓。后续在 `ios/manifest.json` 中公开：

- App Store 或 TestFlight URL
- `versionName` 与 build number
- 最低 iOS 版本
- 审核状态或公开发布时间
- 权限、隐私、模型调用相关变更说明

iOS App Store 隐私政策页面由 GitHub Pages 提供：

```text
https://imkida.github.io/V_IME_releases/privacy/
```

iOS App Store 支持页面：

```text
https://imkida.github.io/V_IME_releases/support/
```

只有在明确使用企业签名或受控测试分发时，才应记录 `.ipa` 下载资产；此类资产仍需包含 SHA-256 和签名来源说明。

## HarmonyOS 发布

HarmonyOS 首次接入时建议记录：

- `.hap` 或应用市场 URL
- bundle name / app id
- 证书指纹
- 设备架构或 API version 要求
- SHA-256 校验信息

## 发布检查清单

1. 使用目标平台的正式签名方式构建安装包。**Android 分发件必须 clean 构建**，不得使用增量构建产物。
2. 用 `npm run release:manifest` 计算每个公开资产的 SHA-256 并更新 manifest。
3. 创建带平台前缀的 GitHub Release tag。
4. 上传安装包、归档包或安装器到 Release assets。
5. 检查对应平台的 manifest 或 appcast。
6. macOS 发布命令自动刷新官网静态数据；确认生成的 `docs/` 和 `website/macos/` 快照一起提交，并执行受影响的同步检查。官网上线需等待下面的 `Website sync` 成功，不能只以 GitHub Pages 成功判断国内同步完成。
7. 校验 JSON 语法和 manifest schema。
8. 用公开 URL 验证匿名用户可访问 Release 页面、下载资产和 raw manifest。
9. 在真实设备或虚拟机上验证更新检查路径。

## 历史

- v1.3.0 到 v1.3.9 早期版本曾发布在主仓 `imkida/V_IME_Android` 的 Release 页。主仓改为私有仓库后，匿名用户访问会得到 HTTP 404。本镜像仓自 `android-v1.3.10` 起承担对外分发，历史 v1.3.x 包随 `android-v1.3.9` 一同补存档于此供归档。

## 反馈

- 主仓 issue tracker：[`imkida/V_IME_Android` issues](https://github.com/imkida/V_IME_Android/issues)（私有，需邀请）
- 公开反馈渠道：邮件 `kida.wong@gmail.com`（见[支持页](https://imkida.github.io/V_IME_releases/support/)与 [macOS 下载页](https://imkida.github.io/V_IME_releases/macos/) 的「联系作者」）。本仓不接受 issue。

## About

Vime 是一款智能语音输入法：说完即得可直接使用的文字，同时带一套完整的中文拼音键盘，需要打字时不用切走。支持自定义 API 和全本地化数据存储，保护隐私安全。产品功能及交互都持续打磨，适配各种场景，提供多格式输出。能说，就坚决不打字：）

这个项目完全基于 VibeCoding 开发，是一次完整的无代码设计尝试。

### 主要能力（Android 端，完成度最高）

**语音线**

- 两档转写风格：`Verbatim`（逐字稿，跳过 LLM）/ `Clean`（智能整理，默认）。
- 三种 session 模式：`Normal` / `Translation`（中英互译）/ `Edit`（按语音指令改写选中文本）。
- 云端 ASR 支持 OpenAI 兼容接口、阿里百炼 Fun-ASR、火山引擎 BigASR；LLM 改写走 OpenAI 兼容 `/v1/chat/completions`。服务地址与 API Key 全部由用户自己填。
- 端侧语音识别运行时随包（仅 arm64，当前仅 debug 渠道），模型按需下载，用于**听写过程中的本地实时预览**；最终文本仍由云端产出，仍需自行配置云端服务。
- 实时预览（实验室，默认关闭）：听写时实时预览识别内容，结束后自动替换为整理结果。

**打字线**

- 完整中文拼音键盘：候选栏与展开面板、逐字筛选、模糊音、一键撤销。
- 自适应字频 / 词频学习；内置词库（专有名词规范化，默认关闭）+ 个人词库。
- Quick Panel：数字 / 字母 / 符号三层快捷键盘，按目标文本框类型自动选首层。

**隐私**

- 客户端直连用户自己配置的 Provider，**项目没有自建业务后端**。
- API Key 经 Android Keystore 加密存储，发请求那一刻才解密。
- 密码输入框下静默拒绝写入。
- 历史记录只存本机，可查询、复用、清理，也可整体关闭。

## macOS 下载主页

`docs/index.html` 是域名根主页，`docs/macos/index.html` 保留原 macOS 地址，两者使用同一份构建资源。`docs/android/index.html` 是 Android 独立单页（静态页面，键盘截图位于 `macos/assets/`），页头可在 Mac / Android 之间切换。GitHub Pages 从 `main:/docs` 发布。网页从所在站点的 `./release.json` 读取当前版本，网络不可用时保留构建快照并提示；不依赖 GitHub raw。

发布命令已自动刷新公开 JSON、内置快照和无脚本下载链接。修改官网源码或直接编辑清单后，可使用现有同步入口；发布前仍需只读一致性检查：

```bash
npm run release:page
npm run release:page -- --check
npm test
```

官网可恢复源码、依赖锁和展示测试在 [website/macos](website/macos/README.md)，位于 Pages 发布目录之外。修改页面时从该目录构建，提交必要源码与实际静态输出，再运行上述同步检查；不提交安装依赖、客户端源码或签名材料。域名根页和 `/macos/` 都需验证资源、更新与安装引导。

### 国内外自动同步

正式发布清单与页面进入 `main` 后，GitHub Pages 沿现有 `main:/docs` 自动发布 vimebot.ai / www.vimebot.ai；`Website sync` 工作流等待海外实际页面与该提交相同，再同步国内 vimebot.com / www.vimebot.com。执行前确认 source 仍是当前 main，串行完成一次发布；之后核对四域名 HTTPS、首页、清单与实际资源字节。下载地址、文件大小、SHA-256、版本与构建来自同一份正式 manifest，不独立维护国内数据。

Vime 速记本独立下载页统一使用 [vimebot.ai/note/](https://vimebot.ai/note/)。四个域名的主站均指向这个地址。独立页与站点地图由 GitHub Pages 发布并核对，未新增国内桶的写入路径。

国内只写官网的首页、隐私/支持页、两份 release.json 和当前引用的公开资源，先资源后清单再首页，旧资源保留。不会写 appcast、安装包、管理后台、DNS、OSS 桶策略、证书、RAM 或 FC。备案页脚由现有按域名逻辑保留，HTTPS 自动续期继续由现有阿里云函数负责。官网同步运行在 GitHub 托管执行器，不需要 Mac 开机。

运行摘要记录 source commit、版本、构建、实际上传文件及四域名核对结果。漂移、上传失败或核对失败时工作流失败，不记已同步；先定位对应运行，再从 Actions 的 `Website sync` 对当前 main 手动恢复，禁止为了刷绿重复启动。发布角色仅信任本仓 main 的 OIDC token，不授予 PR/其他仓库权限；`VIME_WEBSITE_ROLE_ARN`、`VIME_WEBSITE_OIDC_PROVIDER_ARN` 为部署所需仓库变量。

“最新更新”显示同一份发布清单中的 Markdown 正文，保留真实已知问题；客户端的 `#whats-new` 入口打开现有更新区。用户文案提案由原发布负责人审定，不自动改写已发布清单或签名 appcast。网站改版不修改安装包、下载地址、发布渠道或 Sparkle appcast。
