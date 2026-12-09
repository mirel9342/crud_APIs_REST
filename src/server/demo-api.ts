import http from "node:http";
import type { AddressInfo } from "node:net";

export interface Post {
  id: number;
  title: string;
  body: string;
  userId: number;
}

type PostInput = Omit<Post, "id">;

const posts: Post[] = [
  {
    id: 1,
    title: "Post inicial",
    body: "Conteudo inicial da API de demonstracao",
    userId: 1,
  },
];

let nextId = 2;

function sendJson(
  response: http.ServerResponse,
  status: number,
  body: unknown,
): void {
  response.writeHead(status, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(body));
}

async function readJson(request: http.IncomingMessage): Promise<unknown> {
  let raw = "";

  for await (const chunk of request) {
    raw += chunk;
  }

  if (!raw) {
    return null;
  }

  return JSON.parse(raw);
}

function isPostInput(value: unknown): value is PostInput {
  if (!value || typeof value !== "object") {
    return false;
  }

  const input = value as Record<string, unknown>;
  return (
    typeof input.title === "string" &&
    input.title.trim().length > 0 &&
    typeof input.body === "string" &&
    input.body.trim().length > 0 &&
    typeof input.userId === "number" &&
    Number.isInteger(input.userId)
  );
}

function getPostId(url: string): number | null {
  const match = /^\/posts\/(\d+)\/?$/.exec(url);
  return match ? Number(match[1]) : null;
}

export const server = http.createServer(async (request, response) => {
  const method = request.method ?? "GET";
  const url = new URL(request.url ?? "/", "http://127.0.0.1").pathname;

  try {
    if (method === "GET" && url === "/") {
      sendJson(response, 200, {
        name: "QA API Integration Demo",
        status: "running",
        endpoints: {
          health: "/health",
          posts: "/posts",
        },
      });
      return;
    }

    if (method === "GET" && url === "/health") {
      sendJson(response, 200, { status: "ok" });
      return;
    }

    if (method === "GET" && url === "/posts") {
      sendJson(response, 200, posts);
      return;
    }

    if (method === "GET" && getPostId(url) !== null) {
      const id = getPostId(url) as number;
      const post = posts.find((item) => item.id === id);
      if (!post) {
        sendJson(response, 404, { error: "Post not found" });
        return;
      }
      sendJson(response, 200, post);
      return;
    }

    if (method === "POST" && url === "/posts") {
      const input = await readJson(request);
      if (!isPostInput(input)) {
        sendJson(response, 400, {
          error: "title, body and integer userId are required",
        });
        return;
      }
      const post: Post = { id: nextId++, ...input };
      posts.push(post);
      sendJson(response, 201, post);
      return;
    }

    if (method === "PUT" && getPostId(url) !== null) {
      const id = getPostId(url) as number;
      const index = posts.findIndex((item) => item.id === id);
      if (index === -1) {
        sendJson(response, 404, { error: "Post not found" });
        return;
      }
      const input = await readJson(request);
      if (!isPostInput(input)) {
        sendJson(response, 400, {
          error: "title, body and integer userId are required",
        });
        return;
      }
      posts[index] = { id, ...input };
      sendJson(response, 200, posts[index]);
      return;
    }

    if (method === "DELETE" && getPostId(url) !== null) {
      const id = getPostId(url) as number;
      const index = posts.findIndex((item) => item.id === id);
      if (index === -1) {
        sendJson(response, 404, { error: "Post not found" });
        return;
      }
      posts.splice(index, 1);
      sendJson(response, 200, { deleted: true, id });
      return;
    }

    sendJson(response, 404, { error: "Endpoint not found" });
  } catch (error) {
    const invalidJson = error instanceof SyntaxError;
    sendJson(
      response,
      invalidJson ? 400 : 500,
      invalidJson ? { error: "Invalid JSON" } : { error: "Internal server error" },
    );
  }
});

if (process.env.NODE_TEST_CONTEXT === undefined) {
  const port = Number(process.env.API_PORT ?? 3001);
  server.listen(port, "127.0.0.1", () => {
    const address = server.address() as AddressInfo;
    console.log(`Demo API listening on http://127.0.0.1:${address.port}`);
  });
}
