import { test, expect, type APIResponse } from "@playwright/test";
import { ApiClient, type PostInput } from "../../src/clients/api-client.ts";
import { invalidPosts, updatedPost, validPost } from "../../src/data/posts.ts";
import type { Post } from "../../src/server/demo-api.ts";

async function expectPost(response: APIResponse, expected: PostInput): Promise<Post> {
  expect(response.ok()).toBeTruthy();
  const post = (await response.json()) as Post;
  expect(post).toEqual({
    id: expect.any(Number),
    title: expected.title,
    body: expected.body,
    userId: expected.userId,
  });
  expect(typeof post.id).toBe("number");
  expect(Number.isInteger(post.id)).toBeTruthy();
  return post;
}

test.describe("Posts API", () => {
  test("GET / retorna informacoes da API", async ({ request }) => {
    const response = await request.get("/");

    expect(response.status()).toBe(200);
    await expect(response.json()).resolves.toEqual({
      name: "QA API Integration Demo",
      status: "running",
      endpoints: {
        health: "/health",
        posts: "/posts",
      },
    });
  });

  test("GET /health retorna status da API", async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.health();

    expect(response.status()).toBe(200);
    await expect(response.json()).resolves.toEqual({ status: "ok" });
  });

  test("GET /posts retorna uma lista JSON valida", async ({ request }) => {
    const api = new ApiClient(request);
    const response = await api.listPosts();

    expect(response.status()).toBe(200);
    const posts = (await response.json()) as Post[];
    expect(Array.isArray(posts)).toBeTruthy();
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      expect(typeof post.id).toBe("number");
      expect(typeof post.title).toBe("string");
      expect(typeof post.body).toBe("string");
      expect(typeof post.userId).toBe("number");
    }
  });

  test("POST /posts cria um post com contrato valido", async ({ request }) => {
    const response = await new ApiClient(request).createPost(validPost);
    await expectPost(response, validPost);
  });

  test("PUT /posts/:id atualiza um post existente", async ({ request }) => {
    const api = new ApiClient(request);
    const created = await expectPost(await api.createPost(validPost), validPost);
    const response = await api.updatePost(created.id, updatedPost);

    await expectPost(response, updatedPost);
  });

  test("DELETE /posts/:id remove um post existente", async ({ request }) => {
    const api = new ApiClient(request);
    const created = await expectPost(await api.createPost(validPost), validPost);
    const response = await api.deletePost(created.id);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ deleted: true, id: created.id });
  });

  test("GET /posts/:id retorna 404 para recurso inexistente", async ({ request }) => {
    const response = await new ApiClient(request).getPost(999999);

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: "Post not found" });
  });

  test("PUT /posts/:id retorna 404 para recurso inexistente", async ({ request }) => {
    const response = await new ApiClient(request).updatePost(999999, updatedPost);

    expect(response.status()).toBe(404);
  });

  test("DELETE /posts/:id retorna 404 para recurso inexistente", async ({ request }) => {
    const response = await new ApiClient(request).deletePost(999999);

    expect(response.status()).toBe(404);
  });

  for (const [index, invalidPost] of invalidPosts.entries()) {
    test(`POST /posts rejeita payload invalido ${index + 1}`, async ({ request }) => {
      const response = await new ApiClient(request).createPostRaw(invalidPost);

      expect(response.status()).toBe(400);
      expect(await response.json()).toHaveProperty("error");
    });
  }

  test("integracao cria, consulta, atualiza e exclui o mesmo post", async ({ request }) => {
    const api = new ApiClient(request);

    const created = await expectPost(await api.createPost(validPost), validPost);
    const fetched = await expectPost(await api.getPost(created.id), validPost);
    expect(fetched.id).toBe(created.id);

    const updated = await expectPost(
      await api.updatePost(created.id, updatedPost),
      updatedPost,
    );
    expect(updated.id).toBe(created.id);

    const deleted = await api.deletePost(created.id);
    expect(deleted.status()).toBe(200);
    expect((await api.getPost(created.id)).status()).toBe(404);
  });
});
