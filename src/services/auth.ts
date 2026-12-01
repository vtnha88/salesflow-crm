/**
 * Mock authentication service (UI demo only – NOT real authentication).
 * Replace with your auth provider (Auth0, Clerk, Supabase, custom JWT…).
 */
import { delay } from "./crud";

export const authService = {
  async login(email: string, password: string) {
    await delay(700);
    if (password === "wrong") throw new Error("Invalid email or password");
    return { token: "demo-token", email };
  },
  async register(data: { name: string; email: string; password: string }) {
    await delay(800);
    return { email: data.email };
  },
  async requestPasswordReset(email: string) {
    await delay(700);
    return { email };
  },
  async resetPassword(_token: string, _password: string) {
    await delay(700);
    return true;
  },
  async verifyEmail(code: string) {
    await delay(700);
    if (code !== "123456" && code.length !== 6) throw new Error("Invalid code");
    return true;
  },
  async unlock(password: string) {
    await delay(600);
    if (!password) throw new Error("Password required");
    return true;
  },
};
