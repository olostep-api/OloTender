"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { useStore } from "@/store";
import { OnboardingForm } from "@/components/OnboardingForm";

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editMode = searchParams.get("edit") === "1";
  const { fetchProfile } = useStore();

  useEffect(() => {
    fetchProfile().then(({ ok }) => {
      if (ok && !editMode) router.push("/dashboard");
    });
  }, [editMode, router, fetchProfile]);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--background)" }}>
      <OnboardingForm />
    </div>
  );
}
