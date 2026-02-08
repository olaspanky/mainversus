"use client";

import { useEffect, useState } from "react";
import { createEmbeddingContext } from "amazon-quicksight-embedding-sdk";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import Loading from "./Loading";

function Dashboard({ dashboardId }) {
  const [dashboardUrl, setDashboardUrl] = useState(null);
  const [embeddingContext, setEmbeddingContext] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [baseUrl, setBaseUrl] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isDashboardMounted, setIsDashboardMounted] = useState(false);
  const [error, setError] = useState(null);

  const router = useRouter();

  // Get user data from Redux (assuming it's stored after login)
const user = useSelector((state) => state.auth.user);
  // Extract necessary fields from Redux user object
  const country = user.country || "nigeria"; // fallback
  const atcLevel = user.atcLevel || [];      // array of therapy areas / ATC levels

  // Set base URL based on country (from Redux)
  useEffect(() => {
    if (hasLoaded) return;

    console.log("[BaseUrl] Country from Redux:", country);

    switch (country.toLowerCase()) {
      case "ghana":
        setBaseUrl("https://acnjewnxnpahnkc5z4lu7mhmrq0nqnpt.lambda-url.eu-central-1.on.aws");
        break;
      case "nigeria":
        setBaseUrl("https://ar2qhujbfgipevxg67pxzajoei0rrivg.lambda-url.eu-central-1.on.aws");
        break;
      default:
        console.error("[BaseUrl] Invalid country:", country);
        setError("Invalid country configuration");
    }
  }, [country, hasLoaded]);

  // Fetch dashboard embed URL
  useEffect(() => {
    if (hasLoaded || !baseUrl) return;

    if (!atcLevel || atcLevel.length === 0) {
      console.log("[EmbedUrl] No ATC levels found — redirecting");
      setError("No therapy areas assigned");
      router.push("/pbr/home2");
      return;
    }

    console.log("[EmbedUrl] Using ATC levels:", atcLevel);

    // Split ATC levels into 8 chunks (as per your original logic)
    const chunkSize = Math.ceil(atcLevel.length / 8);
    const capitalize = (str) => str.replace(/\b\w/g, (char) => char.toUpperCase());

    const chunks = Array(8)
      .fill()
      .map((_, i) => atcLevel.slice(i * chunkSize, (i + 1) * chunkSize));

    let [atc2String, atc2_1string, atc2_2string, atc2_3string, atc2_4string, atc2_5string, atc2_6string, atc2_7string] =
      chunks.map((chunk) => capitalize(chunk.join(",")));

    // Fallback for empty chunks
    [atc2_1string, atc2_2string, atc2_3string, atc2_4string, atc2_5string, atc2_6string, atc2_7string] = [
      atc2_1string || atc2String,
      atc2_2string || atc2String,
      atc2_3string || atc2String,
      atc2_4string || atc2String,
      atc2_5string || atc2String,
      atc2_6string || atc2String,
      atc2_7string || atc2String,
    ];

    const url = `${baseUrl}?dashboardId=${dashboardId}&atc2=${atc2String}&atc2_1=${atc2_1string}&atc2_2=${atc2_2string}&atc2_3=${atc2_3string}&atc2_4=${atc2_4string}&atc2_5=${atc2_5string}&atc2_6=${atc2_6string}&atc2_7=${atc2_7string}`;

    console.log("[EmbedUrl] Generated URL:", url);

    fetch(url)
      .then((response) => {
        console.log("[EmbedUrl] Fetch response status:", response.status);
        return response.json();
      })
      .then((response) => {
        console.log("[EmbedUrl] Fetch response data:", response);
        if (response.EmbedUrl) {
          setDashboardUrl(response.EmbedUrl);
          setHasLoaded(true);
        } else {
          console.error("[EmbedUrl] No EmbedUrl in response:", response);
          setError("Failed to retrieve dashboard URL");
        }
      })
      .catch((err) => {
        console.error("[EmbedUrl] Fetch error:", err);
        setError("Error fetching dashboard URL");
        router.push("/pbr/home2");
      });
  }, [baseUrl, dashboardId, atcLevel, hasLoaded, router]);

  // Initialize embedding context
  useEffect(() => {
    if (!dashboardUrl || embeddingContext) return;

    console.log("[EmbeddingContext] Creating embedding context for URL:", dashboardUrl);

    createEmbeddingContext()
      .then((context) => {
        console.log("[EmbeddingContext] Context created:", context);
        setEmbeddingContext(context);
      })
      .catch((err) => {
        console.error("[EmbeddingContext] Error creating context:", err);
        setError("Error initializing embedding context");
      });
  }, [dashboardUrl, embeddingContext]);

  // Embed the dashboard
  useEffect(() => {
    if (!embeddingContext || !dashboardUrl || dashboard) return;

    const embedDashboard = async () => {
      const { embedDashboard } = embeddingContext;
      const container = document.getElementById("dashboard");

      if (!container) {
        console.error("[EmbedDashboard] Container not found");
        return;
      }

      console.log("[EmbedDashboard] Embedding dashboard with URL:", dashboardUrl);

      const options = {
        url: dashboardUrl,
        container,
        height: "100%",
        width: "100%",
        scrolling: "no",
        featureConfigurations: {
          bookmarks: { enabled: true },
          statePersistence: { enabled: true },
        },
      };

      try {
        const embeddedDashboard = await embedDashboard(options);
        console.log("[EmbedDashboard] Dashboard embedded:", embeddedDashboard);
        setDashboard(embeddedDashboard);
        setIsDashboardMounted(true);
        setLoading(false);

        // Toggle bookmarks pane
        try {
          await embeddedDashboard.toggleBookmarksPane();
          console.log("[Bookmarks] Bookmarks pane toggled");
        } catch (e) {
          console.warn("[Bookmarks] Could not toggle bookmarks pane:", e);
        }

        // Log sheets for debugging
        const sheets = await embeddedDashboard.getSheets();
        console.log("[Sheets] Available sheets:", sheets);

        // Optional: bookmark / parameter listeners
        embeddedDashboard.on("BOOKMARKS_CHANGED", (event) => {
          console.log("[Bookmarks] Changed:", event);
        });

        embeddedDashboard.on("PARAMETERS_CHANGED", async (event) => {
          console.log("[Filters] Parameters changed:", event);
        });
      } catch (err) {
        console.error("[EmbedDashboard] Embedding failed:", err);
        setError("Failed to embed dashboard");
        setLoading(false);
      }
    };

    embedDashboard();
  }, [embeddingContext, dashboardUrl, dashboard]);

  if (error) {
    return (
      <main>
        <div className="h-[1500px] flex items-center justify-center">
          <p className="text-red-600">{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="h-full">
      {loading && <Loading />}
      <div className="h-[1500px]" id="dashboard" />
    </main>
  );
}

export default Dashboard;