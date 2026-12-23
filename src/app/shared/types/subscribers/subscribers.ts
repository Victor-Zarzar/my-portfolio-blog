export type SubscriberRow = {
  id: string;
  email: string;
  locale: string;
  status: "pending" | "confirmed" | "unsubscribed";
  createdAt: Date;
};
