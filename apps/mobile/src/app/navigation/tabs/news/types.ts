export type NewsStackParamList = {
  NewsFeed: undefined;
  NewsDetails: {
    id: string;
    title: string;
    content: string;
    category: 'promotion' | 'security' | 'general';
    publishedAt: Date;
  };
};
