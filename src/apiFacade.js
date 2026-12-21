import { jwtDecode } from "jwt-decode";

/**
 * Reads the logged-in user from the token in localStorage.
 * Deletes the token if it has expired.
 *
 * @returns {{id: number, username: string, roles: string[]} | null} the user, or null for a guest
 */
export function getUser() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const claims = jwtDecode(token);
  // exp is in seconds, Date.now() is in milliseconds
  if (claims.exp * 1000 < Date.now()) {
    localStorage.removeItem("token");
    return null;
  }
  return { id: claims.id, username: claims.sub, roles: claims.roles.split(",") };
}

/**
 * Sends a request to the API. All the other API functions use this one.
 * Adds the token if the user is logged in.
 *
 * @param {string} method the HTTP method, e.g. "GET" or "POST"
 * @param {string} path the path after /api, e.g. "/guides/1"
 * @param {object} [body] the data to send as JSON, if any
 * @returns {Promise<any>} the response data, or null if the response has no content
 * @throws {Error} with a message for the user if the request fails
 */
async function request(method, path, body) {
  const headers = {};
  if (getUser()) headers.Authorization = "Bearer " + localStorage.getItem("token");
  if (body) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch("/api" + path, {
      method,
      headers,
      body: body && JSON.stringify(body),
    });
  } catch {
    // fetch only throws when there's no answer at all
    throw new Error("Can't reach the server. Check your connection and try again.");
  }

  // 204 No Content has no JSON to read
  if (res.status === 204) return null;

  // Some errors (e.g. when the API is down) have no JSON body, so fall back to an empty object
  const data = await res.json().catch(() => ({}));

  // fetch doesn't throw on 404 or 500, so the status is checked here
  if (!res.ok) {
    if (res.status === 401) localStorage.removeItem("token"); // the token is no longer valid
    throw new Error(data.msg || `Something went wrong (${res.status})`);
  }
  return data;
}

// ---------- Login ----------

/**
 * Logs in and saves the token in localStorage.
 *
 * @returns {Promise<object>} the logged-in user
 * @throws {Error} if the username or password is wrong
 */
export async function login(username, password) {
  const data = await request("POST", "/auth/login", { username, password });
  localStorage.setItem("token", data.token);
  return getUser();
}

/** Creates an account. Use login afterwards to get a token. */
export const signup = (username, email, password) =>
  request("POST", "/users", { username, email, password });

/** Logs out by deleting the token. */
export const logout = () => localStorage.removeItem("token");

// ---------- Reading guides ----------

/** Gets all published guides, without their nodes. */
export const getGuides = () => request("GET", "/guides");

/**
 * Gets one guide with its node tree. Hidden nodes have content set to null.
 *
 * @param {number} id the guide's id
 * @param {"STORY" | "FASTEST"} mode the order to sort the nodes in
 */
export const getGuide = (id, mode) => request("GET", `/guides/${id}?mode=${mode}`);

/** Reveals a node and everything under it. */
export const revealNode = (id) => request("POST", `/nodes/${id}/reveal`);

/** Hides a node and everything under it again. */
export const hideNode = (id) => request("DELETE", `/nodes/${id}/reveal`);

export const resetReveals = (guideId) => request("DELETE", `/guides/${guideId}/reveal`);

/** Gets all games, for the dropdown when creating a guide. */
export const getGames = () => request("GET", "/games");

// ---------- Writing guides (requires login) ----------

/** Gets the logged-in user's own guides, drafts included. */
export const getMyGuides = () => request("GET", "/guides/mine");

/** Creates a guide. It starts as a draft. */
export const createGuide = (title, gameId) => request("POST", "/guides", { title, gameId });

/** Deletes a guide and all its nodes. */
export const deleteGuide = (id) => request("DELETE", `/guides/${id}`);

/** Publishes a guide, so everyone can see it. */
export const publishGuide = (id) => request("POST", `/guides/${id}/publish`);

/** Makes a guide a draft again. */
export const unpublishGuide = (id) => request("DELETE", `/guides/${id}/publish`);

export const updateNode = (id, changes) => request("PUT", `/nodes/${id}`, changes);

/**
 * Adds a node to a guide.
 *
 * @param {number} guideId
 * @param {{title: string, content: string, parentId: number|null, storyOrderNumber: number, priorityNumber: number}} node
 */
export const createNode = (guideId, node) => request("POST", `/guides/${guideId}/nodes`, node);

/** Deletes a node and everything under it. */
export const deleteNode = (id) => request("DELETE", `/nodes/${id}`);
