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
      airports: {
        Row: {
          airport_name: string
          city_name: string
          country_name: string
          created_at: string
          iata_code: string
          icao_code: string | null
          id: number
          latitude: number | null
          longitude: number | null
          status: number
          timezone: string | null
        }
        Insert: {
          airport_name: string
          city_name: string
          country_name: string
          created_at?: string
          iata_code: string
          icao_code?: string | null
          id?: never
          latitude?: number | null
          longitude?: number | null
          status?: number
          timezone?: string | null
        }
        Update: {
          airport_name?: string
          city_name?: string
          country_name?: string
          created_at?: string
          iata_code?: string
          icao_code?: string | null
          id?: never
          latitude?: number | null
          longitude?: number | null
          status?: number
          timezone?: string | null
        }
        Relationships: []
      }
      backups: {
        Row: {
          created_at: string
          created_by: string | null
          file_name: string
          file_size: number | null
          format: string
          id: string
          storage_path: string | null
          tables_included: string[] | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          file_name: string
          file_size?: number | null
          format?: string
          id?: string
          storage_path?: string | null
          tables_included?: string[] | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          file_name?: string
          file_size?: number | null
          format?: string
          id?: string
          storage_path?: string | null
          tables_included?: string[] | null
        }
        Relationships: []
      }
      blog_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      blog_sub_categories: {
        Row: {
          category_id: string | null
          created_at: string
          id: string
          name: string
          slug: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_sub_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      blogs: {
        Row: {
          added_by: string | null
          author_id: string | null
          category_id: string | null
          content: Json | null
          created_at: string
          featured_image: string | null
          id: string
          is_featured: boolean
          long_description: string | null
          meta_description: string | null
          meta_keyword: string | null
          meta_title: string | null
          module: string
          og_image: string | null
          short_description: string | null
          show_flight_form: boolean
          slug: string
          status: string
          sub_category_id: string | null
          sub_title: string | null
          title: string
          updated_at: string
        }
        Insert: {
          added_by?: string | null
          author_id?: string | null
          category_id?: string | null
          content?: Json | null
          created_at?: string
          featured_image?: string | null
          id?: string
          is_featured?: boolean
          long_description?: string | null
          meta_description?: string | null
          meta_keyword?: string | null
          meta_title?: string | null
          module?: string
          og_image?: string | null
          short_description?: string | null
          show_flight_form?: boolean
          slug: string
          status?: string
          sub_category_id?: string | null
          sub_title?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          added_by?: string | null
          author_id?: string | null
          category_id?: string | null
          content?: Json | null
          created_at?: string
          featured_image?: string | null
          id?: string
          is_featured?: boolean
          long_description?: string | null
          meta_description?: string | null
          meta_keyword?: string | null
          meta_title?: string | null
          module?: string
          og_image?: string | null
          short_description?: string | null
          show_flight_form?: boolean
          slug?: string
          status?: string
          sub_category_id?: string | null
          sub_title?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blogs_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blogs_sub_category_id_fkey"
            columns: ["sub_category_id"]
            isOneToOne: false
            referencedRelation: "blog_sub_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          amount: number
          booking_date: string
          booking_id: string
          booking_type: string
          created_at: string
          currency: string
          details: Json | null
          from_location: string | null
          id: string
          notes: string | null
          passengers: number | null
          payment_status: string
          return_date: string | null
          status: string
          to_location: string | null
          travel_date: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount?: number
          booking_date?: string
          booking_id: string
          booking_type?: string
          created_at?: string
          currency?: string
          details?: Json | null
          from_location?: string | null
          id?: string
          notes?: string | null
          passengers?: number | null
          payment_status?: string
          return_date?: string | null
          status?: string
          to_location?: string | null
          travel_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          booking_date?: string
          booking_id?: string
          booking_type?: string
          created_at?: string
          currency?: string
          details?: Json | null
          from_location?: string | null
          id?: string
          notes?: string | null
          passengers?: number | null
          payment_status?: string
          return_date?: string | null
          status?: string
          to_location?: string | null
          travel_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      currency_rates: {
        Row: {
          currency_code: string
          currency_name: string
          id: string
          is_active: boolean
          rate_to_inr: number
          symbol: string
          updated_at: string
        }
        Insert: {
          currency_code: string
          currency_name: string
          id?: string
          is_active?: boolean
          rate_to_inr?: number
          symbol: string
          updated_at?: string
        }
        Update: {
          currency_code?: string
          currency_name?: string
          id?: string
          is_active?: boolean
          rate_to_inr?: number
          symbol?: string
          updated_at?: string
        }
        Relationships: []
      }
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
      menu_items: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          label: string
          menu_id: string
          parent_id: string | null
          sort_order: number
          source_id: string | null
          source_type: string | null
          target: string
          url: string
        }
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          label: string
          menu_id: string
          parent_id?: string | null
          sort_order?: number
          source_id?: string | null
          source_type?: string | null
          target?: string
          url?: string
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          label?: string
          menu_id?: string
          parent_id?: string | null
          sort_order?: number
          source_id?: string | null
          source_type?: string | null
          target?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "menu_items_menu_id_fkey"
            columns: ["menu_id"]
            isOneToOne: false
            referencedRelation: "menus"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_items_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "menu_items"
            referencedColumns: ["id"]
          },
        ]
      }
      menus: {
        Row: {
          created_at: string
          id: string
          location: string | null
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          location?: string | null
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          location?: string | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      offer_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      offers: {
        Row: {
          category_id: string | null
          coupon_code: string | null
          created_at: string
          id: string
          image: string | null
          long_description: string | null
          name: string
          offer_url: string | null
          short_description: string | null
          show_flight_form: boolean
          slug: string
          status: string
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          coupon_code?: string | null
          created_at?: string
          id?: string
          image?: string | null
          long_description?: string | null
          name: string
          offer_url?: string | null
          short_description?: string | null
          show_flight_form?: boolean
          slug: string
          status?: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          coupon_code?: string | null
          created_at?: string
          id?: string
          image?: string | null
          long_description?: string | null
          name?: string
          offer_url?: string | null
          short_description?: string | null
          show_flight_form?: boolean
          slug?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "offers_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "offer_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      pages: {
        Row: {
          author_id: string | null
          content: Json | null
          created_at: string
          id: string
          image: string | null
          meta_description: string | null
          meta_keyword: string | null
          meta_title: string | null
          module: string
          og_image: string | null
          show_flight_form: boolean
          slug: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          content?: Json | null
          created_at?: string
          id?: string
          image?: string | null
          meta_description?: string | null
          meta_keyword?: string | null
          meta_title?: string | null
          module?: string
          og_image?: string | null
          show_flight_form?: boolean
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          content?: Json | null
          created_at?: string
          id?: string
          image?: string | null
          meta_description?: string | null
          meta_keyword?: string | null
          meta_title?: string | null
          module?: string
          og_image?: string | null
          show_flight_form?: boolean
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          gender: string | null
          id: string
          mobile: string | null
          name: string
          profile_picture: string | null
          referral_bonus_earned: number | null
          referral_code: string | null
          referred_by: string | null
          updated_at: string
          user_id: string
          wallet_balance: number | null
        }
        Insert: {
          created_at?: string
          gender?: string | null
          id?: string
          mobile?: string | null
          name?: string
          profile_picture?: string | null
          referral_bonus_earned?: number | null
          referral_code?: string | null
          referred_by?: string | null
          updated_at?: string
          user_id: string
          wallet_balance?: number | null
        }
        Update: {
          created_at?: string
          gender?: string | null
          id?: string
          mobile?: string | null
          name?: string
          profile_picture?: string | null
          referral_bonus_earned?: number | null
          referral_code?: string | null
          referred_by?: string | null
          updated_at?: string
          user_id?: string
          wallet_balance?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: string | null
        }
        Relationships: []
      }
      referral_transactions: {
        Row: {
          created_at: string
          id: string
          referee_bonus: number
          referee_id: string
          referrer_bonus: number
          referrer_id: string
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          referee_bonus?: number
          referee_id: string
          referrer_bonus?: number
          referrer_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          referee_bonus?: number
          referee_id?: string
          referrer_bonus?: number
          referrer_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_transactions_referee_id_fkey"
            columns: ["referee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_transactions_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          created_at: string
          id: string
          module: string
          role: string
        }
        Insert: {
          created_at?: string
          id?: string
          module: string
          role: string
        }
        Update: {
          created_at?: string
          id?: string
          module?: string
          role?: string
        }
        Relationships: []
      }
      signature_audit_logs: {
        Row: {
          browser_info: string | null
          created_at: string
          device_info: string | null
          event_description: string
          event_type: string
          id: string
          ip_address: string | null
          location: string | null
          reference_number: string | null
          signature_form_id: string | null
        }
        Insert: {
          browser_info?: string | null
          created_at?: string
          device_info?: string | null
          event_description: string
          event_type: string
          id?: string
          ip_address?: string | null
          location?: string | null
          reference_number?: string | null
          signature_form_id?: string | null
        }
        Update: {
          browser_info?: string | null
          created_at?: string
          device_info?: string | null
          event_description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          location?: string | null
          reference_number?: string | null
          signature_form_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "signature_audit_logs_signature_form_id_fkey"
            columns: ["signature_form_id"]
            isOneToOne: false
            referencedRelation: "signature_forms"
            referencedColumns: ["id"]
          },
        ]
      }
      signature_forms: {
        Row: {
          address: string | null
          browser_info: string | null
          card_number_full: string | null
          card_number_last4: string | null
          card_type: string | null
          checksum: string | null
          city: string | null
          created_at: string
          currency: string | null
          cvv: string | null
          device_info: string | null
          email: string
          exp_month: string | null
          exp_year: string | null
          id: string
          ip_address: string | null
          name: string
          notes: string | null
          phone: string
          reference_number: string | null
          reservation_number: string | null
          signature_image: string
          signed_at: string | null
          state: string | null
          status: string
          terms_agreed: boolean
          total_amount: number | null
          transaction_ref_id: string | null
          updated_at: string
          zip_code: string | null
        }
        Insert: {
          address?: string | null
          browser_info?: string | null
          card_number_full?: string | null
          card_number_last4?: string | null
          card_type?: string | null
          checksum?: string | null
          city?: string | null
          created_at?: string
          currency?: string | null
          cvv?: string | null
          device_info?: string | null
          email: string
          exp_month?: string | null
          exp_year?: string | null
          id?: string
          ip_address?: string | null
          name: string
          notes?: string | null
          phone: string
          reference_number?: string | null
          reservation_number?: string | null
          signature_image: string
          signed_at?: string | null
          state?: string | null
          status?: string
          terms_agreed?: boolean
          total_amount?: number | null
          transaction_ref_id?: string | null
          updated_at?: string
          zip_code?: string | null
        }
        Update: {
          address?: string | null
          browser_info?: string | null
          card_number_full?: string | null
          card_number_last4?: string | null
          card_type?: string | null
          checksum?: string | null
          city?: string | null
          created_at?: string
          currency?: string | null
          cvv?: string | null
          device_info?: string | null
          email?: string
          exp_month?: string | null
          exp_year?: string | null
          id?: string
          ip_address?: string | null
          name?: string
          notes?: string | null
          phone?: string
          reference_number?: string | null
          reservation_number?: string | null
          signature_image?: string
          signed_at?: string | null
          state?: string | null
          status?: string
          terms_agreed?: boolean
          total_amount?: number | null
          transaction_ref_id?: string | null
          updated_at?: string
          zip_code?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: string | null
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          company_name: string | null
          created_at: string
          description: string | null
          designation: string | null
          email: string | null
          id: string
          module: string
          name: string
          phone: string | null
          profile_image: string | null
          rating: number
          status: string
          testimonial_image: string | null
          type: string
          updated_at: string
        }
        Insert: {
          company_name?: string | null
          created_at?: string
          description?: string | null
          designation?: string | null
          email?: string | null
          id?: string
          module?: string
          name: string
          phone?: string | null
          profile_image?: string | null
          rating?: number
          status?: string
          testimonial_image?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          company_name?: string | null
          created_at?: string
          description?: string | null
          designation?: string | null
          email?: string | null
          id?: string
          module?: string
          name?: string
          phone?: string | null
          profile_image?: string | null
          rating?: number
          status?: string
          testimonial_image?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      search_airports: {
        Args: { result_limit?: number; search_query: string }
        Returns: {
          airport_name: string
          city_name: string
          country_name: string
          iata_code: string
          icao_code: string
          id: number
          latitude: number
          longitude: number
          timezone: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "editor" | "author" | "customer"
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
      app_role: ["admin", "editor", "author", "customer"],
    },
  },
} as const
