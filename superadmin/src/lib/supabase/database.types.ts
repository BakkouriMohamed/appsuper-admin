
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "birthday_offers": {
                  Row: {
                    "attempted_at": string | null,"client_id": string,"created_at": string,"expires_at": string,"id": string,"notified_at": string | null,"offer_day": string,"percent": number,"redeemed_at": string | null,"redeemed_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "attempted_at"?: string | null,"client_id": string,"created_at"?: string,"expires_at": string,"id"?: string,"notified_at"?: string | null,"offer_day": string,"percent": number,"redeemed_at"?: string | null,"redeemed_by"?: string | null
                  }
                  Update: {
                    "attempted_at"?: string | null,"client_id"?: string,"created_at"?: string,"expires_at"?: string,"id"?: string,"notified_at"?: string | null,"offer_day"?: string,"percent"?: number,"redeemed_at"?: string | null,"redeemed_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "birthday_offers_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                },"businesses": {
                  Row: {
                    "birthday_enabled": boolean,"birthday_percent": number,"card_colors": Json,"card_design": string,"card_prefix": string,"created_at": string,"id": string,"last_card_number": number,"last_client_number": number,"name": string,"reward_label": string,"slug": string,"stamp_cooldown_minutes": number,"stamps_required": number,"suspended_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "birthday_enabled"?: boolean,"birthday_percent"?: number,"card_colors"?: Json,"card_design"?: string,"card_prefix": string,"created_at"?: string,"id"?: string,"last_card_number"?: number,"last_client_number"?: number,"name": string,"reward_label"?: string,"slug": string,"stamp_cooldown_minutes"?: number,"stamps_required"?: number,"suspended_at"?: string | null
                  }
                  Update: {
                    "birthday_enabled"?: boolean,"birthday_percent"?: number,"card_colors"?: Json,"card_design"?: string,"card_prefix"?: string,"created_at"?: string,"id"?: string,"last_card_number"?: number,"last_client_number"?: number,"name"?: string,"reward_label"?: string,"slug"?: string,"stamp_cooldown_minutes"?: number,"stamps_required"?: number,"suspended_at"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"cards": {
                  Row: {
                    "business_id": string,"client_id": string | null,"code": string,"created_at": string,"origin": string,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "business_id": string,"client_id"?: string | null,"code": string,"created_at"?: string,"origin"?: string,"status"?: string
                  }
                  Update: {
                    "business_id"?: string,"client_id"?: string | null,"code"?: string,"created_at"?: string,"origin"?: string,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cards_business_id_fkey"
      columns: ["business_id"]
isOneToOne: false
      referencedRelation: "businesses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "cards_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                },"clients": {
                  Row: {
                    "birthday": string | null,"business_id": string,"consent_at": string | null,"created_at": string,"display_name": string,"first_name": string | null,"id": string,"last_visit_at": string | null,"number": number,"phone": string | null,"rewards_redeemed": number,"stamps": number,"total_visits": number,"wallet_object_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "birthday"?: string | null,"business_id": string,"consent_at"?: string | null,"created_at"?: string,"display_name"?: never,"first_name"?: string | null,"id"?: string,"last_visit_at"?: string | null,"number": number,"phone"?: string | null,"rewards_redeemed"?: number,"stamps"?: number,"total_visits"?: number,"wallet_object_id"?: string | null
                  }
                  Update: {
                    "birthday"?: string | null,"business_id"?: string,"consent_at"?: string | null,"created_at"?: string,"display_name"?: never,"first_name"?: string | null,"id"?: string,"last_visit_at"?: string | null,"number"?: number,"phone"?: string | null,"rewards_redeemed"?: number,"stamps"?: number,"total_visits"?: number,"wallet_object_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "clients_business_id_fkey"
      columns: ["business_id"]
isOneToOne: false
      referencedRelation: "businesses"
      referencedColumns: ["id"]
    }
                  ]
                },"message_suggestions": {
                  Row: {
                    "body": string,"business_id": string,"position": number,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"business_id": string,"position": number,"title": string
                  }
                  Update: {
                    "body"?: string,"business_id"?: string,"position"?: number,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "message_suggestions_business_id_fkey"
      columns: ["business_id"]
isOneToOne: false
      referencedRelation: "businesses"
      referencedColumns: ["id"]
    }
                  ]
                },"notification_recipients": {
                  Row: {
                    "client_id": string,"created_at": string,"notification_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_id": string,"created_at"?: string,"notification_id": string
                  }
                  Update: {
                    "client_id"?: string,"created_at"?: string,"notification_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notification_recipients_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notification_recipients_notification_id_fkey"
      columns: ["notification_id"]
isOneToOne: false
      referencedRelation: "notifications"
      referencedColumns: ["id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "body": string,"business_id": string,"client_id": string | null,"created_at": string,"id": string,"notified_count": number,"segment": string | null,"sent_at": string | null,"status": string,"target": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"business_id": string,"client_id"?: string | null,"created_at"?: string,"id"?: string,"notified_count"?: number,"segment"?: string | null,"sent_at"?: string | null,"status"?: string,"target": string,"title": string
                  }
                  Update: {
                    "body"?: string,"business_id"?: string,"client_id"?: string | null,"created_at"?: string,"id"?: string,"notified_count"?: number,"segment"?: string | null,"sent_at"?: string | null,"status"?: string,"target"?: string,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notifications_business_id_fkey"
      columns: ["business_id"]
isOneToOne: false
      referencedRelation: "businesses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notifications_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                },"push_keys": {
                  Row: {
                    "id": boolean,"private_key": string,"public_key": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: boolean,"private_key": string,"public_key": string
                  }
                  Update: {
                    "id"?: boolean,"private_key"?: string,"public_key"?: string
                  }
                  Relationships: [
                    
                  ]
                },"push_subscriptions": {
                  Row: {
                    "auth": string,"client_id": string,"created_at": string,"endpoint": string,"p256dh": string
                  }
                  ComputedFields: never
                  Insert: {
                    "auth": string,"client_id": string,"created_at"?: string,"endpoint": string,"p256dh": string
                  }
                  Update: {
                    "auth"?: string,"client_id"?: string,"created_at"?: string,"endpoint"?: string,"p256dh"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "push_subscriptions_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                },"staff": {
                  Row: {
                    "business_id": string,"created_at": string,"email": string,"role": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "business_id": string,"created_at"?: string,"email": string,"role"?: string,"user_id": string
                  }
                  Update: {
                    "business_id"?: string,"created_at"?: string,"email"?: string,"role"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "staff_business_id_fkey"
      columns: ["business_id"]
isOneToOne: false
      referencedRelation: "businesses"
      referencedColumns: ["id"]
    }
                  ]
                },"super_admins": {
                  Row: {
                    "created_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"visits": {
                  Row: {
                    "card_code": string | null,"client_id": string,"created_at": string,"id": number,"staff_user_id": string | null,"type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "card_code"?: string | null,"client_id": string,"created_at"?: string,"id"?: never,"staff_user_id"?: string | null,"type": string
                  }
                  Update: {
                    "card_code"?: string | null,"client_id"?: string,"created_at"?: string,"id"?: never,"staff_user_id"?: string | null,"type"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "visits_card_code_fkey"
      columns: ["card_code"]
isOneToOne: false
      referencedRelation: "cards"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "visits_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "add_stamp":
{ Args: { "p_card_code"?: string,"p_client_id": string }; Returns: Json
                           },
"business_overview":
{ Args: Record<PropertyKey, never>; Returns: {
              "card_prefix": string,"cards": number,"clients": number,"created_at": string,"id": string,"last_visit_at": string,"name": string,"suspended_at": string,"visits_30d": number
            }[]
                           },
"client_overview":
{ Args: { "p_window_days": number }; Returns: {
              "card_code": string,"created_at": string,"display_name": string,"first_name": string,"id": string,"last_visit_at": string,"number": number,"phone": string,"recent_visits": number,"stamps": number,"total_visits": number
            }[]
                           },
"create_birthday_offers":
{ Args: Record<PropertyKey, never>; Returns: {
              "business_name": string,"client_id": string,"expires_at": string,"first_name": string,"offer_id": string,"percent": number,"wallet_object_id": string
            }[]
                           },
"create_business":
{ Args: { "p_card_prefix": string,"p_name": string,"p_owner_email": string,"p_owner_id": string,"p_reward_label": string,"p_slug": string,"p_stamps_required": number }; Returns: Json
                           },
"create_cards":
{ Args: { "p_business_id": string,"p_count": number }; Returns: string[]
                           },
"dashboard_stats":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"disable_card":
{ Args: { "p_code": string }; Returns: Json
                           },
"generate_cards":
{ Args: { "p_count": number }; Returns: string[]
                           },
"is_owner":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_super_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"my_business_id":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"open_card":
{ Args: { "p_code": string }; Returns: Json
                           },
"random_card_suffix":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"redeem_birthday_offer":
{ Args: { "p_card_code"?: string,"p_client_id": string }; Returns: Json
                           },
"redeem_reward":
{ Args: { "p_card_code"?: string,"p_client_id": string }; Returns: Json
                           },
"register_client":
{ Args: { "p_birthday"?: string,"p_first_name": string,"p_phone": string,"p_slug": string }; Returns: Json
                           },
"rename_client":
{ Args: { "p_birthday"?: string,"p_client_id": string,"p_first_name": string }; Returns: Json
                           },
"replace_card":
{ Args: { "p_client_id": string,"p_new_code": string }; Returns: Json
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
