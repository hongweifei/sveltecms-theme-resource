# SvelteCMS 资源分享主题

资源分享主题：列表浏览、分类与标签筛选、详情下载、评论插槽。依赖 [`sveltecms-plugin-resource`](../sveltecms-plugin-resource) 插件。

发布形态与 [sveltecms-theme-template](https://github.com/hongweifei/sveltecms-theme-template) 一致：zip 上传后台安装，或发 npm。

## 快速开始

```bash
pnpm install
pnpm ensure      # 装配宿主：克隆框架、安装宿主依赖、同步 theme/ 到宿主
pnpm dev         # http://localhost:5180
```

进 `/admin` 注册管理员 → 「插件管理」启用 `resource` → 「主题管理」启用并分配 `resource`。插件未启用时主题不可激活（依赖声明 `requires.plugins`）。

```bash
pnpm test        # 单测（主题契约自检 + 卡片投影）
pnpm check       # svelte-check 类型门禁
pnpm package     # dist/resource-<version>.zip + SHA-256
```

## 页面

| 路径                        | 模板       | 内容                                             |
| --------------------------- | ---------- | ------------------------------------------------ |
| `/`                         | `home`     | 搜索、统计、分类入口、精选、最近更新             |
| `/resource`                 | `list`     | 分类/标签筛选、最新/下载/点赞排序、分页          |
| `/resource/{slug}`          | `detail`   | 资源信息、下载区、点赞收藏、正文、评论、相关资源 |
| `/resource_category/{slug}` | `taxonomy` | 分类归档                                         |
| `/resource_tag/{slug}`      | `taxonomy` | 标签归档                                         |
| `/search?q=`                | `search`   | 资源搜索                                         |
| 其他                        | `404`      | 兜底                                             |

列表与详情用 `/[collection]`、`/[collection]/[slug]` 占位，loader 里校验 `collection === 'resource'`，因此资源集合改名需同步改 loader。

## 设置

后台「主题 → 设置」：

| 分组 | 字段                                                     |
| ---- | -------------------------------------------------------- |
| 站点 | `siteName`、`siteDescription`、`footerText`              |
| 首页 | `heroTitle`、`heroText`                                  |
| 样式 | `accent`（强调色）、`perPage`（每页资源数）              |
| 路径 | `listPath`（资源列表路径）、`searchPath`（资源搜索路径） |

`theme.customizer.ts` 把同样字段分面板暴露给实时预览，`theme.test.ts` 断言面板引用的字段都真实存在。

## 与既有站点共存（按路径分配主题）

资源主题可以独占整站，也可以只覆盖一个路径前缀——例如在博客站里新增 `/resource`，
其余页面仍由博客主题渲染。做法是后台「主题 → 主题分配」加一条按路径的正则规则：

| 匹配                        | 主题       |
| --------------------------- | ---------- |
| `^/resource($\|/)`          | `resource` |
| `^/resource_category($\|/)` | `resource` |
| `^/resource_tag($\|/)`      | `resource` |

全局主题保持原样（如 `blog`），未命中的路径继续用全局主题。

共存时**必须**把 `searchPath` 改到资源前缀下（如 `/resource/search`）。原因：两个主题
都声明 `/search` 时，分配规则按路径匹配只会命中一个，另一个页面直接 404；把资源搜索
收缩到自己的前缀下即可各用各的。`listPath` 同理——它决定卡片链接、面包屑与「查看全部」
指向哪里，改成前缀后主题内部所有链接自动跟随，无需改代码。

导航入口由站点的菜单数据驱动（`main` 菜单加一条 `/resource`），同时出现在两个主题的
页头——主题不需要为此改一行代码。

## 文案

界面固定文案全部收在 `theme/locales/{zh-CN,en}.ts`，经 `theme.config.ts` 的 `locales` 注册，宿主按请求 locale 选出词条后以 `themeLabels` 注入布局、模板与卡片组件；取词逻辑在 `lib/i18n.ts`。新增词条先写 `zh-CN.ts`，再补 `en.ts`——`theme.test.ts` 逐条校验两语言 key 集合一致。

## 评论

详情页渲染 `ThemePluginSlot name="frontend:content-after"`，并在客户端把当前条目写入
`window.__CMS_PAGE__ = { id, collection: 'resource' }`。评论、分享一类插件挂载时读这个
全局读内容项 id 与集合，据此按内容项绑定数据；缺了它，插件只能退回纯路径绑定，评论区
会因为拿不到类型白名单而不渲染。插件的评论类型白名单里需要包含 `resource`。

## 数据来源

- 列表与详情：`cms.content.query('resource', …)`、`cms.content.findBySlug('resource', slug)`
- 分类与标签：`cms.taxonomy.listTerms('resource_category' | 'resource_tag')`、`cms.getTerms('resource', id)`
- 下载、点赞、收藏：插件接口 `/api/v1/plugin/resource/{stats,view,like,favorite,download}`

主题不直接读写数据库，也不自带表。
