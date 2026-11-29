/** 前台文案（英文）。键必须与 zh-CN.ts 完全一致，theme.test.ts 逐条校验。 */
export default {
  // ── 导航、页头与页脚 ────────────────────────────────
  nav_home: "Home",
  nav_resources: "Resources",
  nav_categories: "Categories",
  nav_tags: "Tags",
  search_placeholder: "Search resources",
  search_submit: "Search",
  a11y_primary_nav: "Primary navigation",
  a11y_search: "Search",
  footer_powered: "Built with SvelteCMS",
  site_default_name: "Resources",
  site_default_description: "Curated resources worth keeping",

  // ── 计量与单位 ─────────────────────────────────────
  count_resources: "{count} resources",
  unit_downloads: "{count} downloads",
  unit_views: "{count} views",
  unit_likes: "{count} likes",
  unit_favorites: "{count} favorites",

  // ── 首页 ───────────────────────────────────────────
  home_eyebrow: "RESOURCE LIBRARY",
  home_stat_resources: "Resources",
  home_stat_downloads: "Downloads",
  home_stat_views: "Views",
  home_stat_categories: "Categories",
  home_featured: "Featured",
  home_latest: "Recently updated",
  home_view_all: "View all",
  home_categories: "Browse by category",
  home_empty:
    "No resources yet. Sign in to the admin and publish the first one.",

  // ── 资源列表 ───────────────────────────────────────
  list_eyebrow: "LIBRARY",
  list_title: "All resources",
  list_empty: "No matching resources.",
  list_all: "All",
  list_all_tags: "All tags",
  list_sort_latest: "Latest",
  list_sort_downloads: "Most downloaded",
  list_sort_likes: "Most liked",
  list_current: "Showing: {name}",
  list_current_search: "Showing: {name} · “{query}”",
  list_category_title: "Category: {name}",
  list_tag_title: "Tag: {name}",

  // ── 资源详情 ───────────────────────────────────────
  detail_updated: "Updated {date}",
  detail_version: "Version {version}",
  detail_platforms: "Platforms",
  detail_tags: "Tags",
  detail_related: "Related resources",
  detail_no_file: "No file or external link has been provided yet.",
  breadcrumb_home: "Home",
  breadcrumb_resources: "Resources",

  // ── 下载与互动 ─────────────────────────────────────
  action_download: "Download",
  action_login_to_download: "Sign in to download",
  action_external: "External download",
  action_login_hint: "Sign in to download and sync favorites",
  action_like: "Like",
  action_liked: "Liked",
  action_favorite: "Favorite",
  action_favorited: "Favorited",
  action_login_required: "Please sign in first",
  action_failed: "Something went wrong, please retry",
  action_loading: "Loading…",

  // ── 分类与标签索引 ─────────────────────────────────
  category_eyebrow: "CATEGORIES",
  category_index_title: "Categories",
  category_index_sub: "Browse every resource by category",
  tag_eyebrow: "TAGS",
  tag_index_title: "Tags",
  tag_index_sub: "Browse every resource by tag",
  taxonomy_pick: "Pick a category or tag to see its resources.",
  taxonomy_empty: "No resources here yet.",

  // ── 搜索 ───────────────────────────────────────────
  search_title: "Search resources",
  search_input_placeholder: "Enter a keyword",
  search_result_count: "{count} resources match “{query}”",
  search_hint: "Enter a keyword to start searching",
  search_empty: "No matching resources. Try another keyword.",

  // ── 分页 ───────────────────────────────────────────
  pagination_aria: "Pagination",
  pagination_prev: "Previous",
  pagination_next: "Next",
  pagination_status: "{page} / {total}",

  // ── 404 ────────────────────────────────────────────
  notfound_title: "Page not found",
  notfound_desc:
    "There is no resource at this address. The link may be outdated.",
  notfound_action: "Browse all resources",

  // ── 页面标题与描述（loader 生成，进 SEO） ───────────
  meta_site: "Resources",
  meta_resources_desc: "Every resource on {site}",
  meta_category_desc: "Resources in category “{name}” on {site}",
  meta_tag_desc: "Resources tagged “{name}” on {site}",
  meta_search: "Search: {query}",
};
