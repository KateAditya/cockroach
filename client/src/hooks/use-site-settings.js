import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

export function useSiteSettings() {
  const { data: siteSettings } = useQuery({
    queryKey: ["/api/site-settings"],
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  useEffect(() => {
    if (siteSettings) {
      // Update document title
      if (siteSettings.siteName) {
        document.title = siteSettings.siteName;
      }

      // Update favicon
      if (siteSettings.faviconUrl) {
        const link =
          document.querySelector("link[rel*='icon']") ||
          document.createElement("link");
        link.type = "image/x-icon";
        link.rel = "icon";
        link.href = siteSettings.faviconUrl;
        if (!document.querySelector("link[rel*='icon']")) {
          document.getElementsByTagName("head")[0].appendChild(link);
        }
      }

      // Update meta description
      if (siteSettings.description) {
        let metaDescription = document.querySelector(
          'meta[name="description"]',
        );
        if (!metaDescription) {
          metaDescription = document.createElement("meta");
          metaDescription.name = "description";
          document.getElementsByTagName("head")[0].appendChild(metaDescription);
        }
        metaDescription.content = siteSettings.description;
      }
    }
  }, [siteSettings]);

  return siteSettings;
}
