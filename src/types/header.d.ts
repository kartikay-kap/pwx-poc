import type { RichtextContentStoryblok, SingleNavItemStoryblok } from "component-types-sb";

type topHeaderData = {
  topMenuLeft: SingleNavItemStoryblok[];
  topMenuRight: SingleNavItemStoryblok[];
};

type alertHeaderData = {
  alertContent?: RichtextContentStoryblok;
  showAlert: boolean;
  showOnce: Boolean;
};

type bottomHeaderData = {
  leftNav: Array;
  rightNav: Array;
};

type subNav = {
  heading: string;
  list: {
    text: string;
    url: string;
  }[];
};

type MenuLink = {
  url: string;
  text: string;
};

type headerThemeType = {
  mainHeader?: string;
  mobileMenuIcon: string;
  dropdown?: string;
};

type search = {
  searchTitle: string;
  searchCategoryList: SearchCategoryStoryblok[];
  searchProductTitle: string;
  searchProductList: any[];
};
