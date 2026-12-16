"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ERROR_COPY, type ErrorCode } from "@/lib/errors";
import { docFromParse, saveDoc } from "@/lib/store";
import type { ParseResponse } from "@/lib/types";

export const PROCESS_STEPS = [
  "Uploading your resume",
  "Reading the PDF text & links",
  "Detecting resume sections",
  "Structuring your profile",
  "Designing your portfolio",
] as const;

export interface UploadError {
  code: ErrorCode;
  title: string;
  message: string;
  hint: string;
}

export type UploadState =
  | { phase: "idle" }
  | { phase: "working"; step: number; progress: number; fileName: string }
  | { phase: "error"; error: UploadError; fileName?: string };

function makeError(code: ErrorCode, message?: string): UploadError {
  const copy = ERROR_COPY[code] ?? ERROR_COPY.PARSE_FAILED;
  return { code, title: copy.title, hint: copy.hint, message: message ?? copy.title };
}

/**
 * Handles the whole upload → parse → open-studio flow with real upload
 * progress (XHR), client-side validation and friendly, typed errors.
 */
export function useResumeUpload() {
  const router = useRouter();
  const [state, setState] = useState<UploadState>({ phase: "idle" });
  const [maxMb, setMaxMb] = useState(5);
  const [engine, setEngine] = useState<"rules" | "ai" | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const xhrRef = useRef<XMLHttpRequest | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d: { maxUploadMb?: number; engine?: "rules" | "ai" }) => {
        if (d.maxUploadMb) setMaxMb(d.maxUploadMb);
        if (d.engine) setEngine(d.engine);
      })
      .catch(() => undefined);
    return () => {
      if (timer.current) clearInterval(timer.current);
      xhrRef.current?.abort();
    };
  }, []);

  const fail = useCallback((code: ErrorCode, message?: string, fileName?: string) => {
    if (timer.current) clearInterval(timer.current);
    setState({ phase: "error", error: makeError(code, message), fileName });
  }, []);

  const upload = useCallback(
    (file: File | null | undefined) => {
      if (!file) return fail("NO_FILE");
      const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      if (!isPdf) return fail("INVALID_TYPE", `“${file.name}” isn't a PDF file.`, file.name);
      if (file.size === 0) return fail("EMPTY_FILE", undefined, file.name);
      if (file.size > maxMb * 1024 * 1024) {
        return fail("TOO_LARGE", `This file is ${(file.size / 1048576).toFixed(1)} MB — the limit is ${maxMb} MB.`, file.name);
      }

      setState({ phase: "working", step: 0, progress: 0, fileName: file.name });
      const form = new FormData();
      form.append("file", file);
      const xhr = new XMLHttpRequest();
      xhrRef.current = xhr;
      xhr.open("POST", "/api/parse");
      xhr.responseType = "json";

      xhr.upload.onprogress = (e) => {
        if (!e.lengthComputable) return;
        setState((s) => (s.phase === "working" ? { ...s, progress: Math.round((e.loaded / e.total) * 100) } : s));
      };
      xhr.upload.onload = () => {
        // Server is now parsing — advance the visible pipeline steps while we wait.
        setState((s) => (s.phase === "working" ? { ...s, step: 1, progress: 100 } : s));
        timer.current = setInterval(() => {
          setState((s) => (s.phase === "working" && s.step < 3 ? { ...s, step: s.step + 1 } : s));
        }, 650);
      };
      xhr.onerror = () => fail("NETWORK", undefined, file.name);
      xhr.onabort = () => setState({ phase: "idle" });
      xhr.onload = () => {
        if (timer.current) clearInterval(timer.current);
        const body = xhr.response as (ParseResponse & { error?: { code: ErrorCode; message: string } }) | null;
        if (xhr.status >= 400 || !body || body.error) {
          return fail(body?.error?.code ?? "PARSE_FAILED", body?.error?.message, file.name);
        }
        setState({ phase: "working", step: 4, progress: 100, fileName: file.name });
        if (!saveDoc(docFromParse(body))) {
          return fail("PARSE_FAILED", "Your browser blocked local storage, so the portfolio couldn't be opened.", file.name);
        }
        setTimeout(() => router.push("/studio"), 550);
      };
      xhr.send(form);
    },
    [fail, maxMb, router],
  );

  const uploadSample = useCallback(
    async (path: string) => {
      try {
        const res = await fetch(path);
        if (!res.ok) throw new Error();
        const blob = await res.blob();
        upload(new File([blob], path.split("/").pop() ?? "sample.pdf", { type: "application/pdf" }));
      } catch {
        fail("NETWORK");
      }
    },
    [fail, upload],
  );

  const cancel = useCallback(() => {
    xhrRef.current?.abort();
    if (timer.current) clearInterval(timer.current);
    setState({ phase: "idle" });
  }, []);

  const reset = useCallback(() => setState({ phase: "idle" }), []);

  return { state, upload, uploadSample, cancel, reset, maxMb, engine };
}
