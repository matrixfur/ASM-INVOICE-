export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.2';
  };
  public: {
    Tables: {
      business_profiles: {
        Row: {
          address: string;
          created_at: string;
          gstin: string;
          id: string;
          location: string;
          name: string;
          phone: string;
          profile_key: string;
          short_name: string;
          subtitle: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          address: string;
          created_at?: string;
          gstin: string;
          id?: string;
          location: string;
          name: string;
          phone?: string;
          profile_key: string;
          short_name: string;
          subtitle?: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          address?: string;
          created_at?: string;
          gstin?: string;
          id?: string;
          location?: string;
          name?: string;
          phone?: string;
          profile_key?: string;
          short_name?: string;
          subtitle?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      invoices: {
        Row: {
          business_profile: string;
          created_at: string;
          customer_gstin: string;
          customer_name: string;
          id: string;
          invoice_date: string;
          invoice_no: string;
          net_amount: number;
          payload: NonNullable<Json>;
          tax_type: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          business_profile?: string;
          created_at?: string;
          customer_gstin?: string;
          customer_name?: string;
          id?: string;
          invoice_date?: string;
          invoice_no?: string;
          net_amount?: number;
          payload: NonNullable<Json>;
          tax_type?: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          business_profile?: string;
          created_at?: string;
          customer_gstin?: string;
          customer_name?: string;
          id?: string;
          invoice_date?: string;
          invoice_no?: string;
          net_amount?: number;
          payload?: NonNullable<Json>;
          tax_type?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          created_at: string;
          description: string;
          hsn_code: string;
          id: string;
          rate: number;
          tax_rate: number;
          unit: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          description: string;
          hsn_code?: string;
          id?: string;
          rate?: number;
          tax_rate?: number;
          unit?: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          description?: string;
          hsn_code?: string;
          id?: string;
          rate?: number;
          tax_rate?: number;
          unit?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
