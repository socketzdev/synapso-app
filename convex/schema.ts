import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Schema v1.1 - Added Slack-style chat tables

export default defineSchema({
  onboarding: defineTable({
    workosOrganizationId: v.string(),
    workspaceType: v.optional(v.string()),
    manageType: v.optional(v.string()),
  }).index("by_workos_organization_id", ["workosOrganizationId"]),

  users: defineTable({
   userId: v.string(), // Clerk/WorkOS ID
   name: v.string(),
   email: v.string(),
   pictureUrl: v.optional(v.string()),
   description: v.optional(v.string()),
   managerId: v.optional(v.string()),
   department: v.optional(v.string()),
   priorityTaskIds: v.optional(v.array(v.id("tasks"))),
   timezone: v.optional(v.string()),
   updatedAt: v.number(),
  }).index("by_userId", ["userId"]),
  spaces: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    organizationId: v.string(),
    color: v.string(),
    icon: v.string(),
    sortOrder: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_organization", ["organizationId"])
    .index("by_organization_and_sort", ["organizationId", "sortOrder"])
    .searchIndex("search_by_name", {
      searchField: "name",
      filterFields: ["organizationId"],
    }),

  lists: defineTable({
    name: v.string(),
    spaceId: v.id("spaces"),
    sortOrder: v.number(),
    organizationId: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_organization", ["organizationId"])
    .index("by_space", ["spaceId"])
    .index("by_space_and_sort", ["spaceId", "sortOrder"])
    .searchIndex("search_by_name", {
      searchField: "name",
      filterFields: ["organizationId", "spaceId"],
    }),

  tasks: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    listId: v.id("lists"),
    status: v.union(
      v.literal("todo"),
      v.literal("in-progress"),
      v.literal("complete"),
    ),
    sortOrder: v.number(),
    priority: v.optional(
      v.union(
        v.literal("low"),
        v.literal("normal"),
        v.literal("high"),
        v.literal("urgent"),
      ),
    ),
    assigneeIds: v.array(v.string()),
    startDate: v.optional(v.number()),
    dueDate: v.optional(v.number()),
    organizationId: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
    embedding: v.optional(v.array(v.number())),
  })
    .index("by_organizationId_and_listId", ["organizationId", "listId"])
    .index("by_list_status_and_sort", ["listId", "status", "sortOrder"])
    .index("by_org_list_status_sort", [
      "organizationId",
      "listId",
      "status",
      "sortOrder",
    ])
    .index("by_list_priority_sort", ["listId", "priority", "sortOrder"])
    .index("by_list_dueDate_sort", ["listId", "dueDate", "sortOrder"])
    .vectorIndex("by_embedding", {
      vectorField: "embedding",
      dimensions: 768,
      filterFields: ["organizationId"],
    })
    .searchIndex("search_by_title", {
      searchField: "title",
      filterFields: ["organizationId", "listId"],
    }),

  agents: defineTable({
    name: v.string(),
    description: v.string(),
    organizationId: v.string(),
    ownerId: v.string(),
    threadId: v.string(),
    instructions: v.string(),
    isActive: v.boolean(),
    avatar: v.string(), // One of /avatar1.jpg, /avatar2.jpg, /avatar3.jpg


    // Manual triggers (embedded - simple on/off toggles)
    manualTriggers: v.object({
      assignTask: v.boolean(), // Task assigned
    }),

    // Tools - simple array of tool IDs from tools.ts
    // Default tools auto-assigned on agent creation (defined in code)
    tools: v.array(v.string()),

    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_threadId", ["threadId"])
    .index("by_organization", ["organizationId"]),

  agentSchedules: defineTable({
    agentId: v.id("agents"),
    cronId: v.optional(v.string()),
    instructions: v.optional(v.string()),

    intervalType: v.union(v.literal("day"), v.literal("week")),
    intervalValue: v.number(), // Every X days/weeks (default: 1)

    // For weekly: which days (0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat) - matches cron format.
    daysOfWeek: v.array(
      v.union(
        v.literal(0),
        v.literal(1),
        v.literal(2),
        v.literal(3),
        v.literal(4),
        v.literal(5),
        v.literal(6),
      ),
    ),

    timeOfDay: v.string(),
    timezone: v.string(),

    startDate: v.number(),
    endDate: v.optional(v.number()),

    isActive: v.boolean(),
    lastRunAt: v.optional(v.number()),

    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_agent", ["agentId"]),

  // Current Threads - Stores the current active thread per user
  currentThreads: defineTable({
    threadId: v.string(),
    userId: v.string(),
  }).index("by_userId", ["userId"]),

  chatThreads: defineTable({
    threadId: v.string(),
    userId: v.string(),
    agentId: v.id("agents"),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_thread", ["userId", "threadId"])
    .index("by_user_agent", ["userId", "agentId"]),

  teams: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    icon: v.string(), // Lucide icon name
    color: v.optional(v.string()), // Tailwind bg-class
    organizationId: v.string(),
    ownerId: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_organization", ["organizationId"])
    .index("by_owner", ["ownerId"]),

  teamMembers: defineTable({
    teamId: v.id("teams"),
    userId: v.string(),
    role: v.union(v.literal("admin"), v.literal("member")),
    joinedAt: v.number(),
  })
    .index("by_team", ["teamId"])
    .index("by_user", ["userId"])
    .index("by_team_and_user", ["teamId", "userId"]),

  channels: defineTable({
    teamId: v.id("teams"),
    name: v.string(),
    description: v.optional(v.string()),
    type: v.union(v.literal("public"), v.literal("private")),
    isFavorite: v.optional(v.boolean()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_team", ["teamId"])
    .index("by_team_name", ["teamId", "name"]),

  channelMessages: defineTable({
    channelId: v.id("channels"),
    userId: v.string(), // ID do usuário ou ID do agente
    body: v.string(),
    type: v.union(v.literal("text"), v.literal("ai"), v.literal("system")),
    parentId: v.optional(v.id("channelMessages")), // Para threads
    threadCount: v.optional(v.number()), // Cache do número de respostas
    mentions: v.optional(v.array(v.string())), // IDs de usuários mencionados
    editedAt: v.optional(v.number()),
    createdAt: v.number(),
    embedding: v.optional(v.array(v.number())),
  })
    .index("by_channel", ["channelId"])
    .index("by_parent", ["parentId"])
    .index("by_channel_created", ["channelId", "createdAt"])
    .vectorIndex("by_embedding", {
      vectorField: "embedding",
      dimensions: 768,
    })
    .searchIndex("search_body", {
      searchField: "body",
      filterFields: ["channelId"],
    }),

  readReceipts: defineTable({
    channelId: v.id("channels"),
    userId: v.string(),
    lastReadMessageId: v.id("channelMessages"),
    updatedAt: v.number(),
  })
    .index("by_channel_and_user", ["channelId", "userId"]),

  notifications: defineTable({
    userId: v.string(), // Destinatário
    issuerId: v.string(), // Quem gerou (usuário ou agente)
    type: v.union(v.literal("mention"), v.literal("reply"), v.literal("system")),
    targetId: v.string(), // ID da mensagem, canal ou tarefa relacionada
    channelId: v.optional(v.id("channels")),
    isRead: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_user_read", ["userId", "isRead"])
    .index("by_user_created", ["userId", "createdAt"]),

  reactions: defineTable({
    messageId: v.id("channelMessages"),
    userId: v.string(),
    emoji: v.string(),
  })
    .index("by_message", ["messageId"])
    .index("by_message_and_user", ["messageId", "userId"]),

  presence: defineTable({
    teamId: v.id("teams"),
    userId: v.string(),
    status: v.union(v.literal("online"), v.literal("offline"), v.literal("typing")),
    channelId: v.optional(v.id("channels")), // Onde está digitando
    lastSeen: v.number(),
  })
    .index("by_team", ["teamId"])
    .index("by_team_and_user", ["teamId", "userId"]),

  calls: defineTable({
    channelId: v.id("channels"),
    hostId: v.string(),
    participants: v.array(v.string()), // IDs dos usuários na call
    isActive: v.boolean(),
    startedAt: v.number(),
    endedAt: v.optional(v.number()),
  })
    .index("by_channel_active", ["channelId", "isActive"]),

  slackIntegrations: defineTable({
    teamId: v.id("teams"),
    slackTeamId: v.string(),
    slackTeamName: v.string(),
    accessToken: v.string(),
    botUserId: v.string(),
    syncChannelId: v.optional(v.id("channels")), // Canal do Synapso vinculado ao Slack
    slackChannelId: v.optional(v.string()), // Canal do Slack vinculado
    createdAt: v.number(),
  })
    .index("by_team", ["teamId"])
    .index("by_slack_team", ["slackTeamId"]),
  calendarIntegrations: defineTable({
    userId: v.string(),
    provider: v.union(v.literal("google"), v.literal("outlook")),
    accessToken: v.string(),
    refreshToken: v.string(),
    expiresAt: v.number(),
    email: v.string(), // The integrated account email
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_provider", ["userId", "provider"]),

  calendarSettings: defineTable({
    userId: v.string(),
    defaultView: v.union(v.literal("day"), v.literal("week"), v.literal("month")),
    showWorkload: v.boolean(),
    sidebarOpen: v.boolean(),
    visibleListIds: v.array(v.id("lists")),
    timezone: v.optional(v.string()),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  calendarEvents: defineTable({
    organizationId: v.string(),
    creatorId: v.string(),
    type: v.union(
      v.literal("event"),
      v.literal("task"),
      v.literal("focus"),
      v.literal("ooo"),
    ),
    title: v.string(),
    description: v.optional(v.string()),
    startTime: v.number(),
    endTime: v.number(),
    color: v.string(),
    location: v.optional(v.string()),
    videoCallUrl: v.optional(v.string()),
    participants: v.array(v.string()), // userIds
    linkedTaskId: v.optional(v.id("tasks")),
    visibility: v.union(v.literal("public"), v.literal("private")),
    status: v.union(v.literal("busy"), v.literal("free"), v.literal("outofoffice")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_organization_and_time", ["organizationId", "startTime"])
    .index("by_creator_and_time", ["creatorId", "startTime"]),
});
