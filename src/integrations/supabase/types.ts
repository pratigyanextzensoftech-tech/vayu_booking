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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      enquiries: {
        Row: {
          adults: number | null
          cabin_class: string | null
          check_in: string | null
          check_out: string | null
          children: number | null
          city: string | null
          created_at: string
          departure_date: string | null
          destination: string | null
          email: string
          from_city: string | null
          guests: number | null
          id: string
          infants: number | null
          message: string | null
          name: string
          nationality: string | null
          num_travelers: number | null
          phone: string | null
          return_date: string | null
          status: string
          subject: string | null
          to_city: string | null
          travel_date: string | null
          trip_type: string | null
          type: string
          updated_at: string
        }
        Insert: {
          adults?: number | null
          cabin_class?: string | null
          check_in?: string | null
          check_out?: string | null
          children?: number | null
          city?: string | null
          created_at?: string
          departure_date?: string | null
          destination?: string | null
          email: string
          from_city?: string | null
          guests?: number | null
          id?: string
          infants?: number | null
          message?: string | null
          name: string
          nationality?: string | null
          num_travelers?: number | null
          phone?: string | null
          return_date?: string | null
          status?: string
          subject?: string | null
          to_city?: string | null
          travel_date?: string | null
          trip_type?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          adults?: number | null
          cabin_class?: string | null
          check_in?: string | null
          check_out?: string | null
          children?: number | null
          city?: string | null
          created_at?: string
          departure_date?: string | null
          destination?: string | null
          email?: string
          from_city?: string | null
          guests?: number | null
          id?: string
          infants?: number | null
          message?: string | null
          name?: string
          nationality?: string | null
          num_travelers?: number | null
          phone?: string | null
          return_date?: string | null
          status?: string
          subject?: string | null
          to_city?: string | null
          travel_date?: string | null
          trip_type?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      signature_forms: {
        Row: {
          address: string
          alternate_phone: string | null
          created_at: string
          departure_date: string | null
          destination: string | null
          email: string
          id: string
          ip_address: string | null
          name: string
          nationality: string | null
          notes: string | null
          num_travelers: number
          origin: string | null
          phone: string
          return_date: string | null
          signature_image: string
          status: string
          terms_agreed: boolean
          travel_type: string | null
          updated_at: string
        }
        Insert: {
          address: string
          alternate_phone?: string | null
          created_at?: string
          departure_date?: string | null
          destination?: string | null
          email: string
          id?: string
          ip_address?: string | null
          name: string
          nationality?: string | null
          notes?: string | null
          num_travelers?: number
          origin?: string | null
          phone: string
          return_date?: string | null
          signature_image: string
          status?: string
          terms_agreed?: boolean
          travel_type?: string | null
          updated_at?: string
        }
        Update: {
          address?: string
          alternate_phone?: string | null
          created_at?: string
          departure_date?: string | null
          destination?: string | null
          email?: string
          id?: string
          ip_address?: string | null
          name?: string
          nationality?: string | null
          notes?: string | null
          num_travelers?: number
          origin?: string | null
          phone?: string
          return_date?: string | null
          signature_image?: string
          status?: string
          terms_agreed?: boolean
          travel_type?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
