# 第三方数据与资源声明

本项目的源代码以 MIT 许可发布。以下外部资源各有独立授权，使用时须遵守其条款。

## 词汇数据

| 资源 | 说明 | 授权 | 署名 |
|---|---|---|---|
| 국립국어원（NIKL）한국어 학습자 어휘 5,965 词 | 官方学习者词表，含初/中/高级、词频、汉字词源 | KOGL Type 1（署名、可商用、可改作） | National Institute of Korean Language (국립국어원), 한국어 학습자 어휘, https://www.korean.go.kr/ |
| topikvocab.foldalpha.com 简体中文释义与例句 | 基于 NIKL 词表的中文翻译、例句及真题高频词衍生统计 | 页面声明："Translations and example sentences are ours and you may use them freely for study." | https://topikvocab.foldalpha.com/download/ |

> 风险提示：中文释义与例句的"for study"措辞未明确商用授权。若将本产品商业化，须向该站作者确认；必要时替换为自译或取得授权的释义。

## 开源依赖

| 依赖 | 用途 | 许可 |
|---|---|---|
| React / React DOM | UI 框架 | MIT |
| Vite / TypeScript | 构建与类型 | MIT / Apache-2.0 |
| idb | IndexedDB 封装 | MIT |
| PapaParse | CSV 解析 | MIT |
| lucide-react | 图标 | ISC |
| Tailwind CSS | 样式 | MIT |
| vite-plugin-pwa / Workbox | 离线缓存 | MIT / Apache-2.0 |

## 算法说明

复习调度器为本项目基于公开的 FSRS（Free Spaced Repetition Scheduler）DSR 记忆模型思想实现的简化版本，参数默认值参考公开资料设定，**并非官方 FSRS-6 完整实现**。后续计划接入官方 MIT 许可的 `fsrs-rs` / `py-fsrs` 参数优化器。

本项目不发送学习数据到任何外部服务；所有学习记录仅存于本机 IndexedDB。

## 在线发音回退

当系统未安装韩语语音包时，发音功能会自动回退到有道词典的公共发音接口
`https://dict.youdao.com/dictvoice?le=ko`，仅传送当前点击的单词/例句文本。
该接口为非官方公共服务，**仅建议用于个人学习**；如需商业发布，请在设置中改为
「仅本地」并安装韩语语音包，或替换为已获授权的商用 TTS 服务。
