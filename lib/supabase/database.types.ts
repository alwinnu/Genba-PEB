export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string
          finding_id: number
          id: number
          note: string | null
          status_from: Database["public"]["Enums"]["finding_status"] | null
          status_to: Database["public"]["Enums"]["finding_status"] | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          finding_id: number
          id?: number
          note?: string | null
          status_from?: Database["public"]["Enums"]["finding_status"] | null
          status_to?: Database["public"]["Enums"]["finding_status"] | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          finding_id?: number
          id?: number
          note?: string | null
          status_from?: Database["public"]["Enums"]["finding_status"] | null
          status_to?: Database["public"]["Enums"]["finding_status"] | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_finding_id_fkey"
            columns: ["finding_id"]
            isOneToOne: false
            referencedRelation: "findings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_finding_id_fkey"
            columns: ["finding_id"]
            isOneToOne: false
            referencedRelation: "v_findings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      areas: {
        Row: {
          created_at: string
          id: number
          is_active: boolean
          name: string
          plant: string | null
        }
        Insert: {
          created_at?: string
          id?: number
          is_active?: boolean
          name: string
          plant?: string | null
        }
        Update: {
          created_at?: string
          id?: number
          is_active?: boolean
          name?: string
          plant?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          color_code: string | null
          id: number
          is_active: boolean
          name: string
          sla_days: number
          sort_order: number | null
        }
        Insert: {
          color_code?: string | null
          id?: number
          is_active?: boolean
          name: string
          sla_days?: number
          sort_order?: number | null
        }
        Update: {
          color_code?: string | null
          id?: number
          is_active?: boolean
          name?: string
          sla_days?: number
          sort_order?: number | null
        }
        Relationships: []
      }
      finding_photos: {
        Row: {
          created_at: string
          finding_id: number
          id: number
          photo_type: Database["public"]["Enums"]["photo_type"]
          storage_path: string
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          finding_id: number
          id?: number
          photo_type?: Database["public"]["Enums"]["photo_type"]
          storage_path: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          finding_id?: number
          id?: number
          photo_type?: Database["public"]["Enums"]["photo_type"]
          storage_path?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "finding_photos_finding_id_fkey"
            columns: ["finding_id"]
            isOneToOne: false
            referencedRelation: "findings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finding_photos_finding_id_fkey"
            columns: ["finding_id"]
            isOneToOne: false
            referencedRelation: "v_findings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finding_photos_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      findings: {
        Row: {
          ai_assisted: boolean
          area_id: number
          category_id: number
          closed_at: string | null
          countermeasure: string | null
          created_at: string
          description: string
          description_embedding: string | null
          due_date: string
          finding_no: string | null
          id: number
          improvement_focus: string | null
          machine_id: number | null
          machine_text: string | null
          pic_id: string | null
          progress_pct: number
          reject_reason: string | null
          repeat_of_id: number | null
          reported_by: string
          risk_level: Database["public"]["Enums"]["risk_level"]
          root_cause: string | null
          session_id: number
          status: Database["public"]["Enums"]["finding_status"]
          subcategory_id: number | null
          updated_at: string
          verified_by: string | null
        }
        Insert: {
          ai_assisted?: boolean
          area_id: number
          category_id: number
          closed_at?: string | null
          countermeasure?: string | null
          created_at?: string
          description: string
          description_embedding?: string | null
          due_date: string
          finding_no?: string | null
          id?: number
          improvement_focus?: string | null
          machine_id?: number | null
          machine_text?: string | null
          pic_id?: string | null
          progress_pct?: number
          reject_reason?: string | null
          repeat_of_id?: number | null
          reported_by: string
          risk_level?: Database["public"]["Enums"]["risk_level"]
          root_cause?: string | null
          session_id: number
          status?: Database["public"]["Enums"]["finding_status"]
          subcategory_id?: number | null
          updated_at?: string
          verified_by?: string | null
        }
        Update: {
          ai_assisted?: boolean
          area_id?: number
          category_id?: number
          closed_at?: string | null
          countermeasure?: string | null
          created_at?: string
          description?: string
          description_embedding?: string | null
          due_date?: string
          finding_no?: string | null
          id?: number
          improvement_focus?: string | null
          machine_id?: number | null
          machine_text?: string | null
          pic_id?: string | null
          progress_pct?: number
          reject_reason?: string | null
          repeat_of_id?: number | null
          reported_by?: string
          risk_level?: Database["public"]["Enums"]["risk_level"]
          root_cause?: string | null
          session_id?: number
          status?: Database["public"]["Enums"]["finding_status"]
          subcategory_id?: number | null
          updated_at?: string
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "findings_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "machines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_pic_id_fkey"
            columns: ["pic_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_repeat_of_id_fkey"
            columns: ["repeat_of_id"]
            isOneToOne: false
            referencedRelation: "findings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_repeat_of_id_fkey"
            columns: ["repeat_of_id"]
            isOneToOne: false
            referencedRelation: "v_findings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_reported_by_fkey"
            columns: ["reported_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "genba_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "subcategories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      genba_sessions: {
        Row: {
          created_at: string
          created_by: string | null
          execution_date: string
          id: number
          notes: string | null
          period: string
          status: Database["public"]["Enums"]["session_status"]
          title: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          execution_date: string
          id?: number
          notes?: string | null
          period: string
          status?: Database["public"]["Enums"]["session_status"]
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          execution_date?: string
          id?: number
          notes?: string | null
          period?: string
          status?: Database["public"]["Enums"]["session_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "genba_sessions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      machines: {
        Row: {
          area_id: number
          code: string
          created_at: string
          id: number
          is_active: boolean
          name: string | null
          qr_token: string
        }
        Insert: {
          area_id: number
          code: string
          created_at?: string
          id?: number
          is_active?: boolean
          name?: string | null
          qr_token?: string
        }
        Update: {
          area_id?: number
          code?: string
          created_at?: string
          id?: number
          is_active?: boolean
          name?: string | null
          qr_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "machines_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          channel: string
          finding_id: number | null
          id: number
          is_read: boolean
          sent_at: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body?: string | null
          channel?: string
          finding_id?: number | null
          id?: number
          is_read?: boolean
          sent_at?: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string | null
          channel?: string
          finding_id?: number | null
          id?: number
          is_read?: boolean
          sent_at?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_finding_id_fkey"
            columns: ["finding_id"]
            isOneToOne: false
            referencedRelation: "findings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_finding_id_fkey"
            columns: ["finding_id"]
            isOneToOne: false
            referencedRelation: "v_findings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          department: string | null
          email: string
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          supervisor_id: string | null
        }
        Insert: {
          created_at?: string
          department?: string | null
          email: string
          full_name: string
          id: string
          is_active?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          supervisor_id?: string | null
        }
        Update: {
          created_at?: string
          department?: string | null
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          supervisor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_supervisor_id_fkey"
            columns: ["supervisor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subcategories: {
        Row: {
          category_id: number
          id: number
          is_active: boolean
          name: string
        }
        Insert: {
          category_id: number
          id?: number
          is_active?: boolean
          name: string
        }
        Update: {
          category_id?: number
          id?: number
          is_active?: boolean
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "subcategories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_findings: {
        Row: {
          ai_assisted: boolean | null
          area_id: number | null
          category_id: number | null
          closed_at: string | null
          countermeasure: string | null
          created_at: string | null
          days_to_close: number | null
          description: string | null
          description_embedding: string | null
          due_date: string | null
          finding_no: string | null
          id: number | null
          improvement_focus: string | null
          is_overdue: boolean | null
          machine_id: number | null
          machine_text: string | null
          pic_id: string | null
          progress_pct: number | null
          reject_reason: string | null
          repeat_of_id: number | null
          reported_by: string | null
          risk_level: Database["public"]["Enums"]["risk_level"] | null
          root_cause: string | null
          session_id: number | null
          status: Database["public"]["Enums"]["finding_status"] | null
          subcategory_id: number | null
          updated_at: string | null
          verified_by: string | null
        }
        Insert: {
          ai_assisted?: boolean | null
          area_id?: number | null
          category_id?: number | null
          closed_at?: string | null
          countermeasure?: string | null
          created_at?: string | null
          days_to_close?: never
          description?: string | null
          description_embedding?: string | null
          due_date?: string | null
          finding_no?: string | null
          id?: number | null
          improvement_focus?: string | null
          is_overdue?: never
          machine_id?: number | null
          machine_text?: string | null
          pic_id?: string | null
          progress_pct?: number | null
          reject_reason?: string | null
          repeat_of_id?: number | null
          reported_by?: string | null
          risk_level?: Database["public"]["Enums"]["risk_level"] | null
          root_cause?: string | null
          session_id?: number | null
          status?: Database["public"]["Enums"]["finding_status"] | null
          subcategory_id?: number | null
          updated_at?: string | null
          verified_by?: string | null
        }
        Update: {
          ai_assisted?: boolean | null
          area_id?: number | null
          category_id?: number | null
          closed_at?: string | null
          countermeasure?: string | null
          created_at?: string | null
          days_to_close?: never
          description?: string | null
          description_embedding?: string | null
          due_date?: string | null
          finding_no?: string | null
          id?: number | null
          improvement_focus?: string | null
          is_overdue?: never
          machine_id?: number | null
          machine_text?: string | null
          pic_id?: string | null
          progress_pct?: number | null
          reject_reason?: string | null
          repeat_of_id?: number | null
          reported_by?: string | null
          risk_level?: Database["public"]["Enums"]["risk_level"] | null
          root_cause?: string | null
          session_id?: number | null
          status?: Database["public"]["Enums"]["finding_status"] | null
          subcategory_id?: number | null
          updated_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "findings_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "machines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_pic_id_fkey"
            columns: ["pic_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_repeat_of_id_fkey"
            columns: ["repeat_of_id"]
            isOneToOne: false
            referencedRelation: "findings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_repeat_of_id_fkey"
            columns: ["repeat_of_id"]
            isOneToOne: false
            referencedRelation: "v_findings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_reported_by_fkey"
            columns: ["reported_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "genba_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "subcategories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      current_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
      dashboard_stats: {
        Args: {
          p_area?: number
          p_category?: number
          p_from: string
          p_pic?: string
          p_to: string
        }
        Returns: Json
      }
    }
    Enums: {
      finding_status: "open" | "in_progress" | "waiting_verification" | "closed"
      photo_type: "before" | "after"
      risk_level: "high" | "medium" | "low"
      session_status: "draft" | "active" | "completed"
      user_role: "admin" | "auditor" | "pic" | "viewer"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      finding_status: ["open", "in_progress", "waiting_verification", "closed"],
      photo_type: ["before", "after"],
      risk_level: ["high", "medium", "low"],
      session_status: ["draft", "active", "completed"],
      user_role: ["admin", "auditor", "pic", "viewer"],
    },
  },
} as const
