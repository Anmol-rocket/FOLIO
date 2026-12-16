export type ErrorCode =
  | "NO_FILE"
  | "INVALID_TYPE"
  | "EMPTY_FILE"
  | "TOO_LARGE"
  | "CORRUPT_PDF"
  | "ENCRYPTED_PDF"
  | "TOO_MANY_PAGES"
  | "NO_TEXT"
  | "NOT_A_RESUME"
  | "PARSE_FAILED"
  | "NETWORK";

export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public status = 400,
  ) {
    super(message);
    this.name = "AppError";
  }
}

/** Friendly titles + recovery hints shown in the UI for each error code. */
export const ERROR_COPY: Record<ErrorCode, { title: string; hint: string }> = {
  NO_FILE: { title: "No file selected", hint: "Choose a PDF resume to continue." },
  INVALID_TYPE: {
    title: "That's not a PDF",
    hint: "Export your resume as PDF from Word, Google Docs or Canva (File → Download → PDF) and try again.",
  },
  EMPTY_FILE: { title: "The file is empty", hint: "The selected file has no content. Try exporting it again." },
  TOO_LARGE: { title: "File is too large", hint: "Compress the PDF or remove embedded images, then upload again." },
  CORRUPT_PDF: { title: "We couldn't open this PDF", hint: "Re-export the PDF from its original editor and retry." },
  ENCRYPTED_PDF: { title: "This PDF is locked", hint: "Remove the password protection and upload again." },
  TOO_MANY_PAGES: { title: "Document is too long", hint: "Upload a resume rather than a full portfolio or report." },
  NO_TEXT: {
    title: "No selectable text found",
    hint: "Export a text-based PDF from your editor (not a photo or scan) so it can be read.",
  },
  NOT_A_RESUME: {
    title: "This doesn't look like a resume",
    hint: "Upload your resume or CV as a PDF. It should include your contact details and sections such as Experience, Education, Skills or Projects.",
  },
  PARSE_FAILED: { title: "Something went wrong", hint: "Please try again. If it keeps failing, try a different export of your resume." },
  NETWORK: { title: "Connection problem", hint: "Check your internet connection and try again." },
};
