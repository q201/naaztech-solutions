export interface BlogSeed {
  slug: string;
  title: string;
  excerpt: string;
  categorySlug: 'ai-rag' | 'cloud-devops' | 'engineering' | 'saas-platforms' | 'web-mobile';
  coverIcon: string;
  coverImage?: string;
  tags: string[];
  authorName: string;
  authorRole: string;
  readTime: string;
  featured?: boolean;
  content: string;
}
