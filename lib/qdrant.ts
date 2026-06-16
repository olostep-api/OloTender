import { QdrantClient } from "@qdrant/js-client-rest";
import { CONSTANTS } from "../config/constants";

export const qdrantClient = new QdrantClient({
  url: process.env.QDRANT_URL,
  apiKey: process.env.QDRANT_API_KEY,
});

export async function ensureCollectionExists() {
  try {
    const res = await qdrantClient.getCollections();
    const exists = res.collections.find(
      (c) => c.name === CONSTANTS.COLLECTION_NAME,
    );
    if (!exists) {
      await qdrantClient.createCollection(CONSTANTS.COLLECTION_NAME, {
        vectors: { size: CONSTANTS.VECTOR_SIZE, distance: "Cosine" },
      });
    }
  } catch (err) {
    console.error("Qdrant collection check failed:", err);
  }
}

export async function upsertTenders(points: any[]) {
  await ensureCollectionExists();
  return qdrantClient.upsert(CONSTANTS.COLLECTION_NAME, {
    wait: true,
    points,
  });
}

export async function updateTenderMeta(id: string, payload: any) {
  return qdrantClient.setPayload(CONSTANTS.COLLECTION_NAME, {
    payload,
    points: [id],
  });
}

export async function searchTenders(vector: number[], limit: number = 10) {
  await ensureCollectionExists();
  return qdrantClient.search(CONSTANTS.COLLECTION_NAME, {
    vector,
    limit,
    with_payload: true,
  });
}

export async function getAllTenders(limit: number = 100) {
  await ensureCollectionExists();
  return qdrantClient.scroll(CONSTANTS.COLLECTION_NAME, {
    limit,
    with_payload: true,
  });
}
