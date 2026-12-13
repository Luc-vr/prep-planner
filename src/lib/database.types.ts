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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      batches: {
        Row: {
          added_to_shopping_list_at: string | null
          confirmed_at: string | null
          cook_date: string
          created_at: string
          id: string
          recipe_id: string
          servings: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_to_shopping_list_at?: string | null
          confirmed_at?: string | null
          cook_date: string
          created_at?: string
          id?: string
          recipe_id: string
          servings: number
          user_id?: string
        }
        Update: {
          added_to_shopping_list_at?: string | null
          confirmed_at?: string | null
          cook_date?: string
          created_at?: string
          id?: string
          recipe_id?: string
          servings?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "batches_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      containers: {
        Row: {
          batch_id: string
          created_at: string
          id: string
          meal_slot: Database["public"]["Enums"]["meal_slot"] | null
          scheduled_at: string | null
          scheduled_date: string | null
          status: Database["public"]["Enums"]["container_status"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          created_at?: string
          id?: string
          meal_slot?: Database["public"]["Enums"]["meal_slot"] | null
          scheduled_at?: string | null
          scheduled_date?: string | null
          status?: Database["public"]["Enums"]["container_status"]
          user_id?: string
        }
        Update: {
          batch_id?: string
          created_at?: string
          id?: string
          meal_slot?: Database["public"]["Enums"]["meal_slot"] | null
          scheduled_at?: string | null
          scheduled_date?: string | null
          status?: Database["public"]["Enums"]["container_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "containers_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
        ]
      }
      ingredients: {
        Row: {
          created_at: string
          id: string
          name: string
          unit: Database["public"]["Enums"]["ingredient_unit"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          unit?: Database["public"]["Enums"]["ingredient_unit"]
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          unit?: Database["public"]["Enums"]["ingredient_unit"]
          user_id?: string
        }
        Relationships: []
      }
      meal_slots: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          slot: Database["public"]["Enums"]["meal_slot"]
          time_of_day: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          slot: Database["public"]["Enums"]["meal_slot"]
          time_of_day: string
          user_id?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          slot?: Database["public"]["Enums"]["meal_slot"]
          time_of_day?: string
          user_id?: string
        }
        Relationships: []
      }
      recipe_ingredients: {
        Row: {
          amount_per_serving: number
          created_at: string
          id: string
          ingredient_id: string
          position: number
          recipe_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_per_serving: number
          created_at?: string
          id?: string
          ingredient_id: string
          position: number
          recipe_id: string
          user_id?: string
        }
        Update: {
          amount_per_serving?: number
          created_at?: string
          id?: string
          ingredient_id?: string
          position?: number
          recipe_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_ingredients_ingredient_id_fkey"
            columns: ["ingredient_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_ingredients_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_steps: {
        Row: {
          created_at: string
          id: string
          position: number
          recipe_id: string
          text: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          position: number
          recipe_id: string
          text: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          position?: number
          recipe_id?: string
          text?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_steps_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipes: {
        Row: {
          archived_at: string | null
          created_at: string
          id: string
          name: string
          photo_path: string | null
          servings: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          id?: string
          name: string
          photo_path?: string | null
          servings: number
          user_id?: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          id?: string
          name?: string
          photo_path?: string | null
          servings?: number
          user_id?: string
        }
        Relationships: []
      }
      shopping_items: {
        Row: {
          amount: number | null
          batch_id: string | null
          checked_at: string | null
          created_at: string
          id: string
          ingredient_id: string | null
          name: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          batch_id?: string | null
          checked_at?: string | null
          created_at?: string
          id?: string
          ingredient_id?: string | null
          name?: string | null
          user_id?: string
        }
        Update: {
          amount?: number | null
          batch_id?: string | null
          checked_at?: string | null
          created_at?: string
          id?: string
          ingredient_id?: string | null
          name?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopping_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopping_items_ingredient_id_fkey"
            columns: ["ingredient_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_batch_to_shopping_list: {
        Args: { p_batch_id: string }
        Returns: undefined
      }
      cancel_batch: { Args: { p_batch_id: string }; Returns: undefined }
      confirm_batch: {
        Args: { p_batch_id: string; p_dropped: string[]; p_servings: number }
        Returns: undefined
      }
      plan_batch: {
        Args: {
          p_cook_date: string
          p_recipe_id: string
          p_schedule: Json
          p_servings: number
        }
        Returns: string
      }
      save_recipe: {
        Args: {
          p_ingredients: Json
          p_name: string
          p_recipe_id?: string
          p_servings: number
          p_steps: string[]
        }
        Returns: string
      }
      update_batch: {
        Args: { p_batch_id: string; p_cook_date: string; p_servings: number }
        Returns: undefined
      }
    }
    Enums: {
      container_status: "planned" | "in_stock" | "eaten" | "discarded"
      ingredient_unit: "g" | "ml" | "piece" | "tbsp" | "tsp"
      meal_slot: "breakfast" | "lunch" | "dinner"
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
      container_status: ["planned", "in_stock", "eaten", "discarded"],
      ingredient_unit: ["g", "ml", "piece", "tbsp", "tsp"],
      meal_slot: ["breakfast", "lunch", "dinner"],
    },
  },
} as const
