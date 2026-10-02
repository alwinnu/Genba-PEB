// Database types, hand-written from docs/schema.sql.
// Replace with generated output once the Supabase project is linked:
//   npx supabase gen types typescript --project-id <id> > lib/supabase/types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "admin" | "auditor" | "pic" | "viewer";
export type FindingStatus = "open" | "in_progress" | "waiting_verification" | "closed";
export type RiskLevel = "high" | "medium" | "low";
export type PhotoType = "before" | "after";
export type SessionStatus = "draft" | "active" | "completed";

type FindingRow = {
  id: number;
  finding_no: string | null;
  session_id: number;
  area_id: number;
  machine_id: number | null;
  machine_text: string | null;
  category_id: number;
  subcategory_id: number | null;
  description: string;
  improvement_focus: string | null;
  risk_level: RiskLevel;
  reported_by: string;
  pic_id: string | null;
  due_date: string;
  status: FindingStatus;
  ai_assisted: boolean;
  repeat_of_id: number | null;
  root_cause: string | null;
  countermeasure: string | null;
  progress_pct: number;
  reject_reason: string | null;
  closed_at: string | null;
  verified_by: string | null;
  description_embedding: string | null;
  created_at: string;
  updated_at: string;
};

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "12";
  };
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: UserRole;
          department: string | null;
          supervisor_id: string | null;
          phone: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          role?: UserRole;
          department?: string | null;
          supervisor_id?: string | null;
          phone?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      areas: {
        Row: {
          id: number;
          name: string;
          plant: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: number;
          name: string;
          plant?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["areas"]["Insert"]>;
        Relationships: [];
      };
      machines: {
        Row: {
          id: number;
          area_id: number;
          code: string;
          name: string | null;
          qr_token: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: number;
          area_id: number;
          code: string;
          name?: string | null;
          qr_token?: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["machines"]["Insert"]>;
        Relationships: [];
      };
      categories: {
        Row: {
          id: number;
          name: string;
          sla_days: number;
          color_code: string | null;
          sort_order: number | null;
          is_active: boolean;
        };
        Insert: {
          id?: number;
          name: string;
          sla_days?: number;
          color_code?: string | null;
          sort_order?: number | null;
          is_active?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
        Relationships: [];
      };
      subcategories: {
        Row: {
          id: number;
          category_id: number;
          name: string;
          is_active: boolean;
        };
        Insert: {
          id?: number;
          category_id: number;
          name: string;
          is_active?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["subcategories"]["Insert"]>;
        Relationships: [];
      };
      genba_sessions: {
        Row: {
          id: number;
          title: string;
          execution_date: string;
          period: string;
          status: SessionStatus;
          notes: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          title: string;
          execution_date: string;
          period: string;
          status?: SessionStatus;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["genba_sessions"]["Insert"]>;
        Relationships: [];
      };
      findings: {
        Row: FindingRow;
        // finding_no, due_date, updated_at are filled by DB triggers.
        Insert: Partial<FindingRow> &
          Pick<FindingRow, "session_id" | "area_id" | "category_id" | "description" | "reported_by">;
        Update: Partial<FindingRow>;
        Relationships: [];
      };
      finding_photos: {
        Row: {
          id: number;
          finding_id: number;
          storage_path: string;
          photo_type: PhotoType;
          uploaded_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          finding_id: number;
          storage_path: string;
          photo_type?: PhotoType;
          uploaded_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["finding_photos"]["Insert"]>;
        Relationships: [];
      };
      activity_logs: {
        Row: {
          id: number;
          finding_id: number;
          user_id: string | null;
          action: string;
          status_from: FindingStatus | null;
          status_to: FindingStatus | null;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          finding_id: number;
          user_id?: string | null;
          action: string;
          status_from?: FindingStatus | null;
          status_to?: FindingStatus | null;
          note?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["activity_logs"]["Insert"]>;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: number;
          user_id: string;
          finding_id: number | null;
          type: string;
          title: string;
          body: string | null;
          channel: string;
          is_read: boolean;
          sent_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          finding_id?: number | null;
          type: string;
          title: string;
          body?: string | null;
          channel?: string;
          is_read?: boolean;
          sent_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: {
      v_findings: {
        Row: FindingRow & {
          is_overdue: boolean;
          days_to_close: number | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      current_role: {
        Args: Record<string, never>;
        Returns: UserRole;
      };
    };
    Enums: {
      user_role: UserRole;
      finding_status: FindingStatus;
      risk_level: RiskLevel;
      photo_type: PhotoType;
      session_status: SessionStatus;
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
