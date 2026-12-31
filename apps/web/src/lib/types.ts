export type Exam = {
  id: string;
  slug: string;
  name: string;
  code: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
};

export type ExamTree = Exam & {
  groups: Array<{ id: string; slug: string; name: string }>;
  subjects: Array<{ id: string; slug: string; name: string; groupId: string | null }>;
};

export type Product = {
  id: string;
  title: string;
  description: string;
  chips: string[];
  productCode: string;
  pricePaise: number | null;
  stock: number | null;
  kind: 'NOTES' | 'TEST_SERIES';
  medium: 'HINDI' | 'ENGLISH';
  format: 'PDF' | 'PHYSICAL';
  hasCover: boolean;
  hasDemo: boolean;
  examName: string;
  examSlug: string;
  subjectId: string;
  subjectName: string;
  subjectSlug: string;
  groupName: string | null;
};

export type User = {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  role: 'STUDENT' | 'ADMIN';
};

export type CartItem = {
  id: string;
  quantity: number;
  product: Product;
};
