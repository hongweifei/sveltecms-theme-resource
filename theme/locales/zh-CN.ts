/**
 * 主题文案：简体中文（基准语言）。
 * 主题界面上的固定文案统一收在这份语言包里，`theme.config.ts` 的 `locales` 把它
 * 注册给宿主，宿主按当前 locale 选出一份词条，以 `themeLabels` 传给布局与每个模板
 * （见 `../lib/i18n.ts`）。新增词条时请在 `en.ts` 补一份——en 缺键会回退到这里，
 * 界面不会出现裸露键名。
 *
 * - `{name}` 是插值占位符，由 i18n.ts 的取词函数替换；
 * - 键名扁平、按作用域前缀分组：nav_ / home_ / list_ / detail_ / search_ / meta_ …
 */
export default {
  // ── 导航、页头与页脚 ────────────────────────────────
  nav_home: "首页",
  nav_resources: "全部资源",
  nav_categories: "分类",
  nav_tags: "标签",
  search_placeholder: "搜索资源",
  search_submit: "搜索",
  a11y_primary_nav: "主导航",
  a11y_search: "搜索",
  footer_powered: "由 SvelteCMS 构建",
  site_default_name: "资源分享",
  site_default_description: "整理与分享值得收藏的资源",

  // ── 计量与单位 ─────────────────────────────────────
  count_resources: "共 {count} 个资源",
  unit_downloads: "{count} 次下载",
  unit_views: "{count} 次浏览",
  unit_likes: "{count} 个赞",
  unit_favorites: "{count} 次收藏",

  // ── 首页 ───────────────────────────────────────────
  home_eyebrow: "资源库",
  home_stat_resources: "资源",
  home_stat_downloads: "累计下载",
  home_stat_views: "累计浏览",
  home_stat_categories: "分类",
  home_featured: "精选资源",
  home_latest: "最近更新",
  home_view_all: "查看全部",
  home_categories: "按分类浏览",
  home_empty: "还没有资源，登录后台发布第一条资源。",

  // ── 资源列表 ───────────────────────────────────────
  list_eyebrow: "资源库",
  list_title: "全部资源",
  list_empty: "没有找到匹配的资源。",
  list_all: "全部",
  list_all_tags: "全部标签",
  list_sort_latest: "最新更新",
  list_sort_downloads: "下载最多",
  list_sort_likes: "点赞最多",
  list_current: "当前：{name}",
  list_current_search: "当前：{name} · 搜索「{query}」",
  list_category_title: "{name} 分类",
  list_tag_title: "标签：{name}",

  // ── 资源详情 ───────────────────────────────────────
  detail_updated: "更新于 {date}",
  detail_version: "版本 {version}",
  detail_platforms: "适用平台",
  detail_tags: "标签",
  detail_related: "相关资源",
  detail_no_file: "作者还没有上传文件或外部地址。",
  breadcrumb_home: "首页",
  breadcrumb_resources: "资源",

  // ── 下载与互动 ─────────────────────────────────────
  action_download: "下载资源",
  action_login_to_download: "登录后下载",
  action_external: "外部下载地址",
  action_login_hint: "登录后可下载并同步收藏",
  action_like: "点赞",
  action_liked: "已赞",
  action_favorite: "收藏",
  action_favorited: "已收藏",
  action_login_required: "请先登录",
  action_failed: "操作失败，请稍后再试",
  action_loading: "加载中…",

  // ── 分类与标签索引 ─────────────────────────────────
  category_eyebrow: "分类",
  category_index_title: "资源分类",
  category_index_sub: "按分类浏览全部资源",
  tag_eyebrow: "标签",
  tag_index_title: "资源标签",
  tag_index_sub: "按标签浏览全部资源",
  taxonomy_pick: "选择一个分类或标签查看资源。",
  taxonomy_empty: "这里还没有资源。",

  // ── 搜索 ───────────────────────────────────────────
  search_title: "搜索资源",
  search_input_placeholder: "输入关键词",
  search_result_count: "「{query}」找到 {count} 个资源",
  search_hint: "输入关键词开始搜索",
  search_empty: "没有找到匹配的资源，换个关键词试试。",

  // ── 分页 ───────────────────────────────────────────
  pagination_aria: "分页",
  pagination_prev: "上一页",
  pagination_next: "下一页",
  pagination_status: "{page} / {total}",

  // ── 404 ────────────────────────────────────────────
  notfound_title: "页面不存在",
  notfound_desc: "这个地址没有对应的资源，可能是链接过期或输入有误。",
  notfound_action: "浏览全部资源",

  // ── 页面标题与描述（loader 生成，进 SEO） ───────────
  meta_site: "资源分享",
  meta_resources_desc: "{site} 的全部资源",
  meta_category_desc: "{site} 中分类为「{name}」的资源",
  meta_tag_desc: "{site} 中标签为「{name}」的资源",
  meta_search: "搜索：{query}",
};
