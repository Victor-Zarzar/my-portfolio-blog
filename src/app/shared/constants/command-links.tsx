import {
  BarChart,
  BookOpen,
  BrickWallFire,
  ChartNoAxesCombined,
  FilePlus2,
  FolderKanban,
  Gauge,
  GraduationCap,
  Home,
  LayoutDashboard,
  Mail,
  Newspaper,
  NewspaperIcon,
  Rss,
  StickyNotePlus,
  Tags,
  TagsIcon,
  User,
} from "lucide-react";
import { FaGraduationCap, FaTags } from "react-icons/fa";
import { SiCoursera } from "react-icons/si";
import type {
  AdminNavItem,
  CommandLink,
} from "@/app/shared/types/command/command";

const iconClass = "mr-0.5 h-4 w-4";

export const publicCommandLinks: CommandLink[] = [
  {
    id: "home",
    labelKey: "nav.home",
    href: "/",
    icon: <Home className={iconClass} />,
  },
  {
    id: "about",
    labelKey: "nav.about",
    href: "/about",
    icon: <User className={iconClass} />,
  },
  {
    id: "projects",
    labelKey: "nav.projects",
    href: "/projects",
    icon: <FolderKanban className={iconClass} />,
  },
  {
    id: "blog",
    labelKey: "nav.blog",
    href: "/blog",
    icon: <BookOpen className={iconClass} />,
  },
  {
    id: "contact",
    labelKey: "nav.contact",
    href: "/contact",
    icon: <Mail className={iconClass} />,
  },
];

export const adminNavigation: AdminNavItem[] = [
  {
    id: "dashboard",
    labelKey: "nav.dashboard",
    href: "/admin",
    icon: <LayoutDashboard className={iconClass} />,
  },
  {
    id: "posts-blog",
    labelKey: "nav.blog",
    icon: <Rss className={iconClass} />,
    items: [
      {
        id: "posts",
        labelKey: "nav.posts.index",
        href: "/admin/posts",
        icon: <NewspaperIcon className={iconClass} />,
      },
      {
        id: "posts-new",
        labelKey: "nav.posts.new",
        href: "/admin/posts/new",
        icon: <StickyNotePlus className={iconClass} />,
      },
    ],
  },
  {
    id: "tags-blog",
    labelKey: "nav.posts.tags",
    icon: <FaTags className={iconClass} />,
    items: [
      {
        id: "posts-tags",
        labelKey: "nav.posts.tags",
        href: "/admin/tags",
        icon: <Tags className={iconClass} />,
      },
      {
        id: "tags-new",
        labelKey: "nav.tags.new",
        href: "/admin/tags/new",
        icon: <FolderKanban className={iconClass} />,
      },
    ],
  },
  {
    id: "courses-blog",
    labelKey: "nav.courses",
    icon: <FaGraduationCap className={iconClass} />,
    items: [
      {
        id: "courses",
        labelKey: "nav.courses",
        href: "/admin/courses",
        icon: <GraduationCap className={iconClass} />,
      },
      {
        id: "courses-new",
        labelKey: "nav.new-course",
        href: "/admin/courses/new",
        icon: <FilePlus2 className={iconClass} />,
      },
    ],
  },
  {
    id: "newsletter",
    labelKey: "nav.newsletter",
    href: "/admin/newsletter",
    icon: <Newspaper className={iconClass} />,
  },
  {
    id: "analytics",
    labelKey: "nav.analytics.title",
    icon: <BarChart className={iconClass} />,
    items: [
      {
        id: "analytics-overview",
        labelKey: "nav.analytics.overview",
        href: "/admin/analytics",
        icon: <Gauge className={iconClass} />,
      },
      {
        id: "analytics-traffic",
        labelKey: "nav.analytics.traffic",
        href: "/admin/analytics/traffic",
        icon: <ChartNoAxesCombined className={iconClass} />,
      },
      {
        id: "analytics-security",
        labelKey: "nav.analytics.security",
        href: "/admin/analytics/security",
        icon: <BrickWallFire className={iconClass} />,
      },
    ],
  },
];

export const adminCommandLinks: CommandLink[] = adminNavigation.flatMap(
  (item) => ("items" in item ? item.items : [item]),
);
