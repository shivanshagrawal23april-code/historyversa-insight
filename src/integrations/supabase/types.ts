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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      bookmarks: {
        Row: {
          created_at: string
          id: string
          kind: string
          label: string
          meta: Json | null
          project_id: string | null
          ref_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          kind: string
          label: string
          meta?: Json | null
          project_id?: string | null
          ref_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          label?: string
          meta?: Json | null
          project_id?: string | null
          ref_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookmarks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          citations: Json | null
          content: string
          created_at: string
          id: string
          role: string
          thread_id: string
          user_id: string
        }
        Insert: {
          citations?: Json | null
          content: string
          created_at?: string
          id?: string
          role: string
          thread_id: string
          user_id: string
        }
        Update: {
          citations?: Json | null
          content?: string
          created_at?: string
          id?: string
          role?: string
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_threads: {
        Row: {
          created_at: string
          id: string
          mode: string
          project_id: string | null
          subject: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          mode?: string
          project_id?: string | null
          subject?: string | null
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          mode?: string
          project_id?: string | null
          subject?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_threads_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      entities: {
        Row: {
          brief: string | null
          canonical_key: string
          created_at: string
          era: string | null
          id: string
          kind: string
          meta: Json | null
          name: string
          region: string | null
          user_id: string
        }
        Insert: {
          brief?: string | null
          canonical_key: string
          created_at?: string
          era?: string | null
          id?: string
          kind: string
          meta?: Json | null
          name: string
          region?: string | null
          user_id: string
        }
        Update: {
          brief?: string | null
          canonical_key?: string
          created_at?: string
          era?: string | null
          id?: string
          kind?: string
          meta?: Json | null
          name?: string
          region?: string | null
          user_id?: string
        }
        Relationships: []
      }
      entity_edges: {
        Row: {
          created_at: string
          id: string
          meta: Json | null
          relation: string
          source_id: string
          target_id: string
          user_id: string
          weight: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          meta?: Json | null
          relation: string
          source_id: string
          target_id: string
          user_id: string
          weight?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          meta?: Json | null
          relation?: string
          source_id?: string
          target_id?: string
          user_id?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "entity_edges_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entity_edges_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
        ]
      }
      entity_places: {
        Row: {
          created_at: string
          date_end: number | null
          date_start: number | null
          entity_id: string
          lat: number
          lng: number
          user_id: string
        }
        Insert: {
          created_at?: string
          date_end?: number | null
          date_start?: number | null
          entity_id: string
          lat: number
          lng: number
          user_id: string
        }
        Update: {
          created_at?: string
          date_end?: number | null
          date_start?: number | null
          entity_id?: string
          lat?: number
          lng?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entity_places_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
        ]
      }
      hv_citations: {
        Row: {
          author: string | null
          created_at: string
          excerpt: string | null
          id: string
          kind: string
          subject_kind: string
          subject_slug: string
          title: string
          url: string | null
          year_label: string | null
        }
        Insert: {
          author?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          kind?: string
          subject_kind: string
          subject_slug: string
          title: string
          url?: string | null
          year_label?: string | null
        }
        Update: {
          author?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          kind?: string
          subject_kind?: string
          subject_slug?: string
          title?: string
          url?: string | null
          year_label?: string | null
        }
        Relationships: []
      }
      hv_civilizations: {
        Row: {
          certainty: string
          counterfactual: string | null
          created_at: string
          end_year: number | null
          era: string
          id: string
          image_key: string | null
          importance: number
          name: string
          pillars: Json
          region: string
          slug: string
          span_label: string
          start_year: number | null
          stats: Json
          thesis: string
          updated_at: string
        }
        Insert: {
          certainty?: string
          counterfactual?: string | null
          created_at?: string
          end_year?: number | null
          era: string
          id?: string
          image_key?: string | null
          importance?: number
          name: string
          pillars?: Json
          region: string
          slug: string
          span_label: string
          start_year?: number | null
          stats?: Json
          thesis: string
          updated_at?: string
        }
        Update: {
          certainty?: string
          counterfactual?: string | null
          created_at?: string
          end_year?: number | null
          era?: string
          id?: string
          image_key?: string | null
          importance?: number
          name?: string
          pillars?: Json
          region?: string
          slug?: string
          span_label?: string
          start_year?: number | null
          stats?: Json
          thesis?: string
          updated_at?: string
        }
        Relationships: []
      }
      hv_events: {
        Row: {
          category: string
          certainty: string
          civilization_slug: string | null
          created_at: string
          era: string
          id: string
          importance: number
          lat: number | null
          lng: number | null
          region: string
          slug: string
          summary: string
          title: string
          year: number
          year_end: number | null
          year_label: string
        }
        Insert: {
          category: string
          certainty?: string
          civilization_slug?: string | null
          created_at?: string
          era: string
          id?: string
          importance?: number
          lat?: number | null
          lng?: number | null
          region: string
          slug: string
          summary: string
          title: string
          year: number
          year_end?: number | null
          year_label: string
        }
        Update: {
          category?: string
          certainty?: string
          civilization_slug?: string | null
          created_at?: string
          era?: string
          id?: string
          importance?: number
          lat?: number | null
          lng?: number | null
          region?: string
          slug?: string
          summary?: string
          title?: string
          year?: number
          year_end?: number | null
          year_label?: string
        }
        Relationships: []
      }
      hv_figures: {
        Row: {
          aura: string
          birth_year: number | null
          certainty: string
          created_at: string
          death_year: number | null
          epigraph: string | null
          era: string
          id: string
          importance: number
          name: string
          openings: Json
          portrait_key: string | null
          quotes: Json
          region: string
          role: string
          sections: Json
          significance: string
          slug: string
          updated_at: string
          years_label: string
        }
        Insert: {
          aura: string
          birth_year?: number | null
          certainty?: string
          created_at?: string
          death_year?: number | null
          epigraph?: string | null
          era: string
          id?: string
          importance?: number
          name: string
          openings?: Json
          portrait_key?: string | null
          quotes?: Json
          region: string
          role: string
          sections?: Json
          significance: string
          slug: string
          updated_at?: string
          years_label: string
        }
        Update: {
          aura?: string
          birth_year?: number | null
          certainty?: string
          created_at?: string
          death_year?: number | null
          epigraph?: string | null
          era?: string
          id?: string
          importance?: number
          name?: string
          openings?: Json
          portrait_key?: string | null
          quotes?: Json
          region?: string
          role?: string
          sections?: Json
          significance?: string
          slug?: string
          updated_at?: string
          years_label?: string
        }
        Relationships: []
      }
      hv_places: {
        Row: {
          blurb: string
          created_at: string
          end_year: number | null
          id: string
          kind: string
          lat: number
          lng: number
          name: string
          region: string
          slug: string
          start_year: number | null
        }
        Insert: {
          blurb: string
          created_at?: string
          end_year?: number | null
          id?: string
          kind?: string
          lat: number
          lng: number
          name: string
          region: string
          slug: string
          start_year?: number | null
        }
        Update: {
          blurb?: string
          created_at?: string
          end_year?: number | null
          id?: string
          kind?: string
          lat?: number
          lng?: number
          name?: string
          region?: string
          slug?: string
          start_year?: number | null
        }
        Relationships: []
      }
      hv_relations: {
        Row: {
          created_at: string
          id: string
          note: string | null
          relation: string
          source_kind: string
          source_slug: string
          target_kind: string
          target_slug: string
        }
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          relation: string
          source_kind: string
          source_slug: string
          target_kind: string
          target_slug: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          relation?: string
          source_kind?: string
          source_slug?: string
          target_kind?: string
          target_slug?: string
        }
        Relationships: []
      }
      image_search_cache: {
        Row: {
          cache_key: string
          created_at: string
          results: Json
        }
        Insert: {
          cache_key: string
          created_at?: string
          results: Json
        }
        Update: {
          cache_key?: string
          created_at?: string
          results?: Json
        }
        Relationships: []
      }
      note_citations: {
        Row: {
          anchor: string | null
          created_at: string
          id: string
          note_id: string
          source_id: string
          user_id: string
        }
        Insert: {
          anchor?: string | null
          created_at?: string
          id?: string
          note_id: string
          source_id: string
          user_id: string
        }
        Update: {
          anchor?: string | null
          created_at?: string
          id?: string
          note_id?: string
          source_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_citations_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "note_citations_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      note_embeddings: {
        Row: {
          embedding: string | null
          note_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          embedding?: string | null
          note_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          embedding?: string | null
          note_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_embeddings_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: true
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
        ]
      }
      note_versions: {
        Row: {
          body_md: string
          created_at: string
          id: string
          note_id: string
          title: string | null
          user_id: string
        }
        Insert: {
          body_md: string
          created_at?: string
          id?: string
          note_id: string
          title?: string | null
          user_id: string
        }
        Update: {
          body_md?: string
          created_at?: string
          id?: string
          note_id?: string
          title?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_versions_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "notes"
            referencedColumns: ["id"]
          },
        ]
      }
      notes: {
        Row: {
          anchors: Json | null
          body_md: string
          created_at: string
          id: string
          project_id: string | null
          target_id: string | null
          target_kind: string
          title: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          anchors?: Json | null
          body_md?: string
          created_at?: string
          id?: string
          project_id?: string | null
          target_id?: string | null
          target_kind: string
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          anchors?: Json | null
          body_md?: string
          created_at?: string
          id?: string
          project_id?: string | null
          target_id?: string | null
          target_kind?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          headline: string | null
          id: string
          ui_prefs: Json
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          headline?: string | null
          id: string
          ui_prefs?: Json
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          headline?: string | null
          id?: string
          ui_prefs?: Json
          updated_at?: string
        }
        Relationships: []
      }
      project_entities: {
        Row: {
          created_at: string
          entity_id: string
          project_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          entity_id: string
          project_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          entity_id?: string
          project_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_entities_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_entities_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          cover_emoji: string | null
          created_at: string
          description: string | null
          id: string
          is_public: boolean
          slug: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          cover_emoji?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_public?: boolean
          slug?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cover_emoji?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_public?: boolean
          slug?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      scenarios: {
        Row: {
          analysis: Json | null
          created_at: string
          era: string | null
          id: string
          model: string | null
          premise: string
          project_id: string | null
          region: string | null
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          analysis?: Json | null
          created_at?: string
          era?: string | null
          id?: string
          model?: string | null
          premise: string
          project_id?: string | null
          region?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          analysis?: Json | null
          created_at?: string
          era?: string | null
          id?: string
          model?: string | null
          premise?: string
          project_id?: string | null
          region?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scenarios_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_reports: {
        Row: {
          created_at: string
          id: string
          kind: string
          payload: Json
          slug: string
          source_id: string
          summary: string | null
          title: string
          user_id: string
          view_count: number
        }
        Insert: {
          created_at?: string
          id?: string
          kind: string
          payload: Json
          slug: string
          source_id: string
          summary?: string | null
          title: string
          user_id: string
          view_count?: number
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          payload?: Json
          slug?: string
          source_id?: string
          summary?: string | null
          title?: string
          user_id?: string
          view_count?: number
        }
        Relationships: []
      }
      shown_images: {
        Row: {
          category: string | null
          created_at: string
          era: string | null
          id: string
          image_key: string
          subject: string | null
          user_id: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          era?: string | null
          id?: string
          image_key: string
          subject?: string | null
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          era?: string | null
          id?: string
          image_key?: string
          subject?: string | null
          user_id?: string
        }
        Relationships: []
      }
      sources: {
        Row: {
          author: string | null
          confidence: number | null
          created_at: string
          excerpt: string | null
          id: string
          kind: string
          project_id: string | null
          title: string
          updated_at: string
          url: string | null
          user_id: string
          year: number | null
        }
        Insert: {
          author?: string | null
          confidence?: number | null
          created_at?: string
          excerpt?: string | null
          id?: string
          kind?: string
          project_id?: string | null
          title: string
          updated_at?: string
          url?: string | null
          user_id: string
          year?: number | null
        }
        Update: {
          author?: string | null
          confidence?: number | null
          created_at?: string
          excerpt?: string | null
          id?: string
          kind?: string
          project_id?: string | null
          title?: string
          updated_at?: string
          url?: string | null
          user_id?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sources_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      usage_events: {
        Row: {
          created_at: string
          id: string
          kind: string
          meta: Json | null
          ref_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          kind: string
          meta?: Json | null
          ref_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          meta?: Json | null
          ref_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "user"],
    },
  },
} as const
