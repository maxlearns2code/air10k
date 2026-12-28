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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      ownership_transfers: {
        Row: {
          created_at: string
          edition_number: number
          id: string
          owner_number: number
          pair_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          edition_number: number
          id?: string
          owner_number: number
          pair_id: string
        }
        Update: {
          created_at?: string
          edition_number?: number
          id?: string
          owner_number?: number
          pair_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ownership_transfers_pair_id_fkey"
            columns: ["pair_id"]
            isOneToOne: false
            referencedRelation: "pairs"
            referencedColumns: ["id"]
          },
        ]
      }
      pairs: {
        Row: {
          category: string
          claimed_at: string | null
          combo_id: string
          created_at: string
          edition_number: number | null
          finish: string
          id: string
          name: string
          owner_key_hash: string | null
          owner_number: number | null
          session_id: string
          status: string
          story: string
          zones: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          category: string
          claimed_at?: string | null
          combo_id: string
          created_at?: string
          edition_number?: number | null
          finish: string
          id?: string
          name: string
          owner_key_hash?: string | null
          owner_number?: number | null
          session_id: string
          status?: string
          story?: string
          zones: NonNullable<Json>
        }
        Update: {
          category?: string
          claimed_at?: string | null
          combo_id?: string
          created_at?: string
          edition_number?: number | null
          finish?: string
          id?: string
          name?: string
          owner_key_hash?: string | null
          owner_number?: number | null
          session_id?: string
          status?: string
          story?: string
          zones?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "pairs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "roll_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      roll_sessions: {
        Row: {
          created_at: string
          id: string
          rolls_used: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          rolls_used?: number
        }
        Update: {
          created_at?: string
          id?: string
          rolls_used?: number
        }
        Relationships: []
      }
      studio_views: {
        Row: {
          angle: string
          created_at: string
          pair_id: string
          path: string | null
          pending_at: string | null
        }
        ComputedFields: never
        Insert: {
          angle: string
          created_at?: string
          pair_id: string
          path?: string | null
          pending_at?: string | null
        }
        Update: {
          angle?: string
          created_at?: string
          pair_id?: string
          path?: string | null
          pending_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "studio_views_pair_id_fkey"
            columns: ["pair_id"]
            isOneToOne: false
            referencedRelation: "pairs"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_pair: {
        Args: { p_key_hash: string; p_pair: string; p_session: string }
        Returns: Json
      }
      claim_studio_angle: {
        Args: { p_angle: string; p_pair: string; p_session: string }
        Returns: boolean
      }
      roll_pair: {
        Args: {
          p_category: string
          p_combo: string
          p_finish: string
          p_name: string
          p_session: string
          p_story: string
          p_zones: Json
        }
        Returns: Json
      }
      transfer_ownership: {
        Args: { p_edition: number; p_new_hash: string; p_old_hash: string }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
