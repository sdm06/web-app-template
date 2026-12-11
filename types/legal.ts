export interface LegalSection {
  title: string;
  paragraphs: readonly string[];
  list?: readonly string[];
}

export interface LegalPageData {
  title: string;
  updatedAt: string;
  intro: string;
  sections: readonly LegalSection[];
}
