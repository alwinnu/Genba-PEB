// App-facing aliases over the generated schema types.
// database.types.ts is generated — regenerate it after any schema change
// (Supabase MCP generate_typescript_types, or
//  npx supabase gen types typescript --project-id <id>), never edit by hand.

import type { Enums, Tables } from "./database.types";

export type { Database, Json } from "./database.types";

export type UserRole = Enums<"user_role">;
export type FindingStatus = Enums<"finding_status">;
export type RiskLevel = Enums<"risk_level">;
export type PhotoType = Enums<"photo_type">;
export type SessionStatus = Enums<"session_status">;

export type Profile = Tables<"profiles">;
