import { useEffect } from "react";
import { APP_CONFIG } from "../constants/app";

/**
 * Sets the browser tab title, e.g. "Dashboard · Auto Care".
 * When pageTitle is undefined the current title is left unchanged,
 * so a page rendered inside a layout can set its own title.
 */
export function useDocumentTitle(pageTitle?: string) {
  useEffect(() => {
    if (pageTitle) document.title = `${pageTitle} · ${APP_CONFIG.APP_NAME}`;
  }, [pageTitle]);
}

export default useDocumentTitle;
