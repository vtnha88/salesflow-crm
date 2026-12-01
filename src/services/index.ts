/**
 * Entity services. Swap these for real API clients when integrating
 * with your backend – the page components only depend on this API.
 */
import { createCrudService } from "./crud";

export const leadService = createCrudService("leads", "ld");
export const contactService = createCrudService("contacts", "ct");
export const companyService = createCrudService("companies", "co");
export const customerService = createCrudService("customers", "cu");
export const dealService = createCrudService("deals", "dl");
export const stageService = createCrudService("stages", "st");
export const taskService = createCrudService("tasks", "tk");
export const activityService = createCrudService("activities", "ac");
export const meetingService = createCrudService("meetings", "mt");
export const productService = createCrudService("products", "pr");
export const userService = createCrudService("users", "u");
export const roleService = createCrudService("roles", "role");
export const notificationService = createCrudService("notifications", "n");

export { authService } from "./auth";
export { delay, newId } from "./crud";
