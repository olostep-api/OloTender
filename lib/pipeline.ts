import { PORTALS } from "../config/portals";
import { scrapeUrl } from "./olostep";
import { mapToProjectSize } from "./projectSize";
import {
  generateEmbedding,
  scoreTender,
  extractTenderDetails,
  llm_extract,
} from "./openai";
import { upsertTenders } from "./qdrant";
import { sendEmailDigest } from "./resend";
import crypto from "crypto";

export async function runPipeline(
  trade: string,
  location: string,
  size: "small" | "medium" | "large",
  email?: string,
  description?: string,
) {
  try {
    const samGovPromise = (async () => {
      const searchUrl = PORTALS[0].searchUrl(trade, location);
      const searchResult = await scrapeUrl(searchUrl);
      const markdown =
        searchResult.markdown_content ||
        searchResult.html_content ||
        searchResult.text_content ||
        "";
      const linkRegex = /\/workspace\/contract\/opp\/[a-zA-Z0-9_-]+\/view/g;
      const matches = Array.from(new Set(markdown.match(linkRegex) || []));
      const detailUrls = matches.map((m) => `${PORTALS[0].detailBaseUrl}${m}`);
      if (detailUrls.length === 0) return [];
      const targetUrls = detailUrls.slice(0, 5);
      const results = [];
      for (const url of targetUrls) {
        try {
          const scrapeRes = await scrapeUrl(url);
          results.push({
            url,
            markdown_content: scrapeRes.markdown_content || "",
            source: "sam.gov",
          });
        } catch (err) {
          console.error(`Failed to scrape ${url}:`, err);
        }
      }
      return results;
    })();

    const nyscrPromise = (async () => {
      const searchUrl = PORTALS[1].searchUrl(trade, location);
      const searchResult = await scrapeUrl(searchUrl);
      const markdown = searchResult.markdown_content || "";

      const { tenders } = await llm_extract(markdown);
      const nyscrResults = [];
      const targetTenders = (tenders || []).slice(0, 5);
      for (const t of targetTenders) {
        const crNumber = t.crNumber || t["CR Number"] || t["cr_number"] || null;
        if (!crNumber) {
          console.warn("[NYSCR] Skipping, no CR number. Keys:", Object.keys(t));
          continue;
        }
        const detailUrl = PORTALS[1].detailBaseUrl + crNumber;
        try {
          const scrapeRes = await scrapeUrl(detailUrl);
          nyscrResults.push({
            url: detailUrl,
            markdown_content: scrapeRes.markdown_content || "",
            source: "nyscr",
            nyscrData: t,
          });
        } catch (err) {
          console.error(`Failed to scrape NYSCR ${detailUrl}:`, err);
        }
      }
      return nyscrResults;
    })();

    const settled = await Promise.allSettled([samGovPromise, nyscrPromise]);
    let mergedResults: any[] = [];
    if (settled[0].status === "fulfilled")
      mergedResults = mergedResults.concat(settled[0].value);
    if (settled[1].status === "fulfilled")
      mergedResults = mergedResults.concat(settled[1].value);

    // If both failed or yielded 0
    if (mergedResults.length === 0) {
      return { status: "success", count: 0, tenders: [] };
    }

    const pointsToUpsert = [];

    // 6. Process each tender
    for (const item of mergedResults) {
      const pageMarkdown = item.markdown_content || "";
      if (pageMarkdown.length < 500) {
        console.warn(
          `WARNING: Very short markdown for this item. Sample:`,
          pageMarkdown.substring(0, 200),
        );
      }

      const parsed =
        item.source === "nyscr" ? {} : await extractTenderDetails(pageMarkdown);

      let uuidString = null;
      let title = "Untitled Tender";
      let agency = "Unknown";
      let deadline = "Unknown";
      let contractValue = "N/A";
      let projectSize = "unknown";
      let bondRequirement = "None";
      let scopeSummary = "";
      let contact = "N/A";
      let noticeType = "N/A";

      if (item.source === "nyscr") {
        uuidString = item.nyscrData?.crNumber || crypto.randomUUID();
        title = item.nyscrData?.title || "Untitled Tender";
        agency = item.nyscrData?.agency || "Unknown";
        deadline = item.nyscrData?.dueDate || "Unknown";
        scopeSummary = item.nyscrData?.category || "";
        noticeType = item.nyscrData?.adType || "N/A";
        contractValue = "N/A";
        projectSize = "unknown";
        bondRequirement = "None";
        contact = "N/A";
      } else {
        const idMatch = item.url.match(/\/opp\/([^\/]+)\/view/);
        uuidString = idMatch ? idMatch[1] : null;
        title = parsed.title || "Untitled Tender";
        scopeSummary = parsed.scope_summary || "";
        contractValue = parsed.contract_value || "N/A";
        projectSize = mapToProjectSize(contractValue);
        bondRequirement = parsed.bond_requirement || "None";
        contact = parsed.contact || "N/A";
        noticeType = parsed.notice_type || "N/A";
        agency = parsed.agency || "Unknown";
        deadline = parsed.deadline || "Unknown";
      }

      // b. embed
      const vector = await generateEmbedding(`${title} ${scopeSummary}`);

      // c. score
      const relevance_score = await scoreTender(
        title,
        scopeSummary,
        projectSize as any,
        trade,
        location,
        size,
        description,
      );

      // const id = uuidString || crypto.randomUUID();
      const id =
        item.source === "nyscr"
          ? parseInt(uuidString as string, 10)
          : uuidString || crypto.randomUUID();

      // d. upsert payload
      pointsToUpsert.push({
        id,
        vector,
        payload: {
          notice_id: uuidString,
          title,
          agency,
          deadline,
          issued_date:
            item.source === "nyscr" ? item.nyscrData?.issueDate || null : null,
          location:
            item.source === "nyscr" ? item.nyscrData?.location || null : null,
          contract_value: contractValue,
          project_size: projectSize,
          bond_requirement: bondRequirement,
          scope_summary: scopeSummary,
          contact,
          notice_type: noticeType,
          source_url: item.url,
          portal: item.source === "nyscr" ? "NYSCR" : "SAM.gov",
          source: item.source || "sam.gov",
          relevance_score,
          scraped_at: new Date().toISOString(),
          viewed: false,
          applied: false,
        },
      });
    }

    if (pointsToUpsert.length > 0) {
      await upsertTenders(pointsToUpsert);

      // 7. send email
      if (email) {
        await sendEmailDigest(
          email,
          pointsToUpsert.map((point) => point.payload),
        );
      }
    }

    return {
      status: "success",
      count: pointsToUpsert.length,
      tenders: pointsToUpsert.map((p) => p.payload),
    };
  } catch (err) {
    console.error("Pipeline error:", err);
    throw err;
  }
}
