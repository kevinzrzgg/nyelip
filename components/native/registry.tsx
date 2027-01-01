import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import ContactPage from "./ContactPage";
import CookiesPage from "./CookiesPage";
import PrivacyPage from "./PrivacyPage";
import TermsPage from "./TermsPage";
import TentangPage from "./TentangPage";
import MenyelipkanPage from "./MenyelipkanPage";
import TerselipPage from "./TerselipPage";
import SelipPage from "./SelipPage";
import MenyelipPage from "./MenyelipPage";
import SelipanPage from "./SelipanPage";
import NyelipDiGigiPage from "./NyelipDiGigiPage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/contact/": ContactPage,
  "/cookies/": CookiesPage,
  "/tentang/": TentangPage,
  "/kata/menyelipkan/": MenyelipkanPage,
  "/kata/terselip/": TerselipPage,
  "/kata/selip/": SelipPage,
  "/kata/menyelip/": MenyelipPage,
  "/kata/selipan/": SelipanPage,
  "/nyelip-di-gigi/": NyelipDiGigiPage,
  "/privacy/": PrivacyPage,
  "/terms/": TermsPage,
};

