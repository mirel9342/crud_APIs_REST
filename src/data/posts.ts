import type { PostInput } from "../clients/api-client.ts";

export const validPost: PostInput = {
  title: "Post criado pelo teste Playwright",
  body: "Corpo do post usado em cenarios positivos e de integracao",
  userId: 7,
};

export const updatedPost: PostInput = {
  title: "Post atualizado pelo teste Playwright",
  body: "Corpo atualizado usado no teste PUT",
  userId: 7,
};

export const invalidPosts: Record<string, unknown>[] = [
  {},
  { title: "", body: "Corpo valido", userId: 7 },
  { title: "Titulo valido", body: "", userId: 7 },
  { title: "Titulo valido", body: "Corpo valido", userId: "7" },
];
