import { CONSTANTS } from "../config/constants";

export async function createSchedule(profileId: string) {
  const webhookUrl = `${CONSTANTS.APP_URL}/api/scrape`;

  const res = await fetch("https://api.olostep.com/v1/schedules", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OLOSTEP_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      method: "POST",
      endpoint: webhookUrl, // full public URL, not localhost
      payload: {}, // /api/scrape reads profile.json itself, no payload needed
      text: "once a week", // natural language, Olostep converts to cron
      expression_timezone: "UTC",
    }),
  });

  const data = await res.json();
  console.log("Schedule created:", data);
  return data.id;
}

export async function deleteSchedule(scheduleId: string) {
  const res = await fetch(
    `https://api.olostep.com/v1/schedules/${scheduleId}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${process.env.OLOSTEP_API_KEY}` },
    },
  );
  return res.ok;
}
