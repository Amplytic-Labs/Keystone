import { Client, Users, Teams } from "node-appwrite";

export function createServerClient(): Client {
  const endpoint = process.env.APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1";
  const projectId = process.env.APPWRITE_PROJECT_ID || "698a0975000d2b5a47df";
  const apiKey = process.env.APPWRITE_API_KEY;
  if (!apiKey) throw new Error("APPWRITE_API_KEY is not set");
  return new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
}

export function getUsers(): Users {
  return new Users(createServerClient());
}

export function getTeams(): Teams {
  return new Teams(createServerClient());
}
