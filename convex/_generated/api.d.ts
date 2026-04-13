/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as agentsCreation from "../agentsCreation.js";
import type * as auth from "../auth.js";
import type * as brain from "../brain.js";
import type * as calendar from "../calendar.js";
import type * as channels from "../channels.js";
import type * as chat from "../chat.js";
import type * as cronJobs from "../cronJobs.js";
import type * as debug from "../debug.js";
import type * as embeddings from "../embeddings.js";
import type * as lib_ai from "../lib/ai.js";
import type * as lib_constants from "../lib/constants.js";
import type * as lib_profiles from "../lib/profiles.js";
import type * as lib_prompts from "../lib/prompts.js";
import type * as lib_utils from "../lib/utils.js";
import type * as lists from "../lists.js";
import type * as messages from "../messages.js";
import type * as nodeAction from "../nodeAction.js";
import type * as onboarding from "../onboarding.js";
import type * as presence from "../presence.js";
import type * as slack from "../slack.js";
import type * as spaces from "../spaces.js";
import type * as syncup from "../syncup.js";
import type * as tasks from "../tasks.js";
import type * as teamChat from "../teamChat.js";
import type * as teams from "../teams.js";
import type * as tools from "../tools.js";
import type * as toolsApi from "../toolsApi.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  agentsCreation: typeof agentsCreation;
  auth: typeof auth;
  brain: typeof brain;
  calendar: typeof calendar;
  channels: typeof channels;
  chat: typeof chat;
  cronJobs: typeof cronJobs;
  debug: typeof debug;
  embeddings: typeof embeddings;
  "lib/ai": typeof lib_ai;
  "lib/constants": typeof lib_constants;
  "lib/profiles": typeof lib_profiles;
  "lib/prompts": typeof lib_prompts;
  "lib/utils": typeof lib_utils;
  lists: typeof lists;
  messages: typeof messages;
  nodeAction: typeof nodeAction;
  onboarding: typeof onboarding;
  presence: typeof presence;
  slack: typeof slack;
  spaces: typeof spaces;
  syncup: typeof syncup;
  tasks: typeof tasks;
  teamChat: typeof teamChat;
  teams: typeof teams;
  tools: typeof tools;
  toolsApi: typeof toolsApi;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  agent: import("@convex-dev/agent/_generated/component.js").ComponentApi<"agent">;
  crons: import("@convex-dev/crons/_generated/component.js").ComponentApi<"crons">;
};
