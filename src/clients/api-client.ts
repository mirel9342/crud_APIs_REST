import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { Post } from "../server/demo-api.ts";

export type PostInput = Omit<Post, "id">;

export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  health(): Promise<APIResponse> {
    return this.request.get("/health");
  }

  listPosts(): Promise<APIResponse> {
    return this.request.get("/posts");
  }

  getPost(id: number): Promise<APIResponse> {
    return this.request.get(`/posts/${id}`);
  }

  createPost(input: PostInput): Promise<APIResponse> {
    return this.request.post("/posts", { data: input });
  }

  createPostRaw(body: unknown): Promise<APIResponse> {
    return this.request.post("/posts", { data: body });
  }

  updatePost(id: number, input: PostInput): Promise<APIResponse> {
    return this.request.put(`/posts/${id}`, { data: input });
  }

  deletePost(id: number): Promise<APIResponse> {
    return this.request.delete(`/posts/${id}`);
  }
}
