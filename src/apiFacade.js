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
 * @throws {Error} with the API's message if the status isn't 200-299
 */
async function request(method, path, body) {
    const headers = {};
    if (getUser()) headers.Authorization = "Bearer " + localStorage.getItem("token");
    if (body) headers["Content-Type"] = "application/json";

    const res = await fetch("/api" + path, {
        method,
        headers,
        body: body && JSON.stringify(body),
    });

    // 204 No Content has no JSON to read
    if (res.status === 204) return null;

    const data = await res.json();
    // fetch doesn't throw on 404 or 500, so the status is checked here
    if (!res.ok) throw new Error(data.msg);
    return data;
}

/**
 * Logs in and saves the token in localStorage.
 *
 * @param {string} username
 * @param {string} password
 * @returns {Promise<object>} the logged-in user
 * @throws {Error} if the username or password is wrong
 */
export async function login(username, password) {
    const data = await request("POST", "/auth/login", { username, password });
    localStorage.setItem("token", data.token);
    return getUser();
}

/** Logs out by deleting the token. */
export const logout = () => localStorage.removeItem("token");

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