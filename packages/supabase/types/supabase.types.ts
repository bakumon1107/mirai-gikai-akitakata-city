export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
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
  public: {
    Tables: {
      ai_settings: {
        Row: {
          feature_id: string
          model: string
          updated_at: string
        }
        Insert: {
          feature_id: string
          model: string
          updated_at?: string
        }
        Update: {
          feature_id?: string
          model?: string
          updated_at?: string
        }
        Relationships: []
      }
      bill_contents: {
        Row: {
          bill_id: string
          content: string
          created_at: string
          difficulty_level: Database["public"]["Enums"]["difficulty_level_enum"]
          id: string
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          bill_id: string
          content: string
          created_at?: string
          difficulty_level: Database["public"]["Enums"]["difficulty_level_enum"]
          id?: string
          summary: string
          title: string
          updated_at?: string
        }
        Update: {
          bill_id?: string
          content?: string
          created_at?: string
          difficulty_level?: Database["public"]["Enums"]["difficulty_level_enum"]
          id?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bill_contents_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
        ]
      }
      bill_discussions: {
        Row: {
          answer_raw: string | null
          answer_summary: string | null
          answerer_name: string | null
          answerer_role: string | null
          bill_id: string
          created_at: string
          exchange_count: number
          id: string
          member_id: string | null
          question_raw: string | null
          question_summary: string | null
          questioner_name: string
          questioner_number: string | null
          questioner_party: string | null
          session_day: number
          updated_at: string
        }
        Insert: {
          answer_raw?: string | null
          answer_summary?: string | null
          answerer_name?: string | null
          answerer_role?: string | null
          bill_id: string
          created_at?: string
          exchange_count?: number
          id?: string
          member_id?: string | null
          question_raw?: string | null
          question_summary?: string | null
          questioner_name: string
          questioner_number?: string | null
          questioner_party?: string | null
          session_day: number
          updated_at?: string
        }
        Update: {
          answer_raw?: string | null
          answer_summary?: string | null
          answerer_name?: string | null
          answerer_role?: string | null
          bill_id?: string
          created_at?: string
          exchange_count?: number
          id?: string
          member_id?: string | null
          question_raw?: string | null
          question_summary?: string | null
          questioner_name?: string
          questioner_number?: string | null
          questioner_party?: string | null
          session_day?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bill_discussions_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bill_discussions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "council_members"
            referencedColumns: ["id"]
          },
        ]
      }
      bill_member_stances: {
        Row: {
          bill_id: string
          comment: string | null
          created_at: string
          id: string
          member_id: string
          stance: string
          updated_at: string
        }
        Insert: {
          bill_id: string
          comment?: string | null
          created_at?: string
          id?: string
          member_id: string
          stance: string
          updated_at?: string
        }
        Update: {
          bill_id?: string
          comment?: string | null
          created_at?: string
          id?: string
          member_id?: string
          stance?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bill_member_stances_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bill_member_stances_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "council_members"
            referencedColumns: ["id"]
          },
        ]
      }
      bills: {
        Row: {
          bill_number: string
          committee_id: string | null
          council_session_id: string | null
          created_at: string
          discussion_summary: string | null
          id: string
          is_featured: boolean
          name: string
          pdf_url: string | null
          publish_status: Database["public"]["Enums"]["bill_publish_status"]
          publish_status_order: number | null
          published_at: string | null
          share_thumbnail_url: string | null
          status: Database["public"]["Enums"]["bill_status_enum"]
          status_note: string | null
          status_order: number | null
          thumbnail_url: string | null
          updated_at: string
        }
        Insert: {
          bill_number?: string
          committee_id?: string | null
          council_session_id?: string | null
          created_at?: string
          discussion_summary?: string | null
          id?: string
          is_featured?: boolean
          name: string
          pdf_url?: string | null
          publish_status?: Database["public"]["Enums"]["bill_publish_status"]
          publish_status_order?: number | null
          published_at?: string | null
          share_thumbnail_url?: string | null
          status: Database["public"]["Enums"]["bill_status_enum"]
          status_note?: string | null
          status_order?: number | null
          thumbnail_url?: string | null
          updated_at?: string
        }
        Update: {
          bill_number?: string
          committee_id?: string | null
          council_session_id?: string | null
          created_at?: string
          discussion_summary?: string | null
          id?: string
          is_featured?: boolean
          name?: string
          pdf_url?: string | null
          publish_status?: Database["public"]["Enums"]["bill_publish_status"]
          publish_status_order?: number | null
          published_at?: string | null
          share_thumbnail_url?: string | null
          status?: Database["public"]["Enums"]["bill_status_enum"]
          status_note?: string | null
          status_order?: number | null
          thumbnail_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bills_committee_id_fkey"
            columns: ["committee_id"]
            isOneToOne: false
            referencedRelation: "committees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bills_council_session_id_fkey"
            columns: ["council_session_id"]
            isOneToOne: false
            referencedRelation: "council_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      bills_tags: {
        Row: {
          bill_id: string
          created_at: string
          tag_id: string
        }
        Insert: {
          bill_id: string
          created_at?: string
          tag_id: string
        }
        Update: {
          bill_id?: string
          created_at?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bills_tags_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bills_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_usage_events: {
        Row: {
          cost_usd: number
          created_at: string
          id: string
          input_tokens: number
          metadata: Json | null
          model: string
          occurred_at: string
          output_tokens: number
          prompt_name: string | null
          session_id: string | null
          total_tokens: number
          user_id: string
        }
        Insert: {
          cost_usd?: number
          created_at?: string
          id?: string
          input_tokens?: number
          metadata?: Json | null
          model: string
          occurred_at?: string
          output_tokens?: number
          prompt_name?: string | null
          session_id?: string | null
          total_tokens?: number
          user_id: string
        }
        Update: {
          cost_usd?: number
          created_at?: string
          id?: string
          input_tokens?: number
          metadata?: Json | null
          model?: string
          occurred_at?: string
          output_tokens?: number
          prompt_name?: string | null
          session_id?: string | null
          total_tokens?: number
          user_id?: string
        }
        Relationships: []
      }
      chats: {
        Row: {
          bill_id: string
          created_at: string
          id: string
          message: string
          role: Database["public"]["Enums"]["chat_role_enum"]
          updated_at: string
          user_id: string | null
        }
        Insert: {
          bill_id: string
          created_at?: string
          id?: string
          message: string
          role: Database["public"]["Enums"]["chat_role_enum"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          bill_id?: string
          created_at?: string
          id?: string
          message?: string
          role?: Database["public"]["Enums"]["chat_role_enum"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chats_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
        ]
      }
      committee_meeting_topics: {
        Row: {
          bill_id: string | null
          created_at: string
          discussion_summary: string | null
          end_voice_no: number | null
          id: string
          meeting_id: string
          speakers: Json
          start_voice_no: number | null
          summary: string | null
          title: string
          topic_order: number
          updated_at: string
        }
        Insert: {
          bill_id?: string | null
          created_at?: string
          discussion_summary?: string | null
          end_voice_no?: number | null
          id?: string
          meeting_id: string
          speakers?: Json
          start_voice_no?: number | null
          summary?: string | null
          title: string
          topic_order: number
          updated_at?: string
        }
        Update: {
          bill_id?: string | null
          created_at?: string
          discussion_summary?: string | null
          end_voice_no?: number | null
          id?: string
          meeting_id?: string
          speakers?: Json
          start_voice_no?: number | null
          summary?: string | null
          title?: string
          topic_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "committee_meeting_topics_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "committee_meeting_topics_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "committee_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      committee_meetings: {
        Row: {
          committee_id: string | null
          committee_name: string
          committee_slug: string
          created_at: string
          id: string
          meeting_date: string
          publish_status: string
          raw_text: string
          source_id: string | null
          source_url: string | null
          speech_count: number | null
          speeches: Json
          summary: string | null
          title: string
          updated_at: string
        }
        Insert: {
          committee_id?: string | null
          committee_name: string
          committee_slug: string
          created_at?: string
          id?: string
          meeting_date: string
          publish_status?: string
          raw_text?: string
          source_id?: string | null
          source_url?: string | null
          speech_count?: number | null
          speeches?: Json
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          committee_id?: string | null
          committee_name?: string
          committee_slug?: string
          created_at?: string
          id?: string
          meeting_date?: string
          publish_status?: string
          raw_text?: string
          source_id?: string | null
          source_url?: string | null
          speech_count?: number | null
          speeches?: Json
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "committee_meetings_committee_id_fkey"
            columns: ["committee_id"]
            isOneToOne: false
            referencedRelation: "committees"
            referencedColumns: ["id"]
          },
        ]
      }
      committees: {
        Row: {
          committee_type: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          committee_type?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          committee_type?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      community_consultation_meetings: {
        Row: {
          ai_representative_quote: string | null
          consultation_id: string
          held_at: string | null
          id: string
          location_name: string
          participant_count: number | null
          theme: string | null
        }
        Insert: {
          ai_representative_quote?: string | null
          consultation_id: string
          held_at?: string | null
          id?: string
          location_name: string
          participant_count?: number | null
          theme?: string | null
        }
        Update: {
          ai_representative_quote?: string | null
          consultation_id?: string
          held_at?: string | null
          id?: string
          location_name?: string
          participant_count?: number | null
          theme?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "community_consultation_meetings_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "community_consultations"
            referencedColumns: ["id"]
          },
        ]
      }
      community_consultation_opinion_tags: {
        Row: {
          opinion_id: string
          tag: string
        }
        Insert: {
          opinion_id: string
          tag: string
        }
        Update: {
          opinion_id?: string
          tag?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_consultation_opinion_tags_opinion_id_fkey"
            columns: ["opinion_id"]
            isOneToOne: false
            referencedRelation: "community_consultation_opinions"
            referencedColumns: ["id"]
          },
        ]
      }
      community_consultation_opinions: {
        Row: {
          ai_summary: string | null
          consultation_id: string
          created_at: string
          department: string
          id: string
          is_cross_department: boolean
          opinion_number: number | null
          opinion_type: string | null
          text: string
        }
        Insert: {
          ai_summary?: string | null
          consultation_id: string
          created_at?: string
          department: string
          id?: string
          is_cross_department?: boolean
          opinion_number?: number | null
          opinion_type?: string | null
          text: string
        }
        Update: {
          ai_summary?: string | null
          consultation_id?: string
          created_at?: string
          department?: string
          id?: string
          is_cross_department?: boolean
          opinion_number?: number | null
          opinion_type?: string | null
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_consultation_opinions_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "community_consultations"
            referencedColumns: ["id"]
          },
        ]
      }
      community_consultations: {
        Row: {
          ai_issue_cards: Json | null
          ai_year_summary: string | null
          created_at: string
          fiscal_year: string
          fiscal_year_label: string
          held_from: string | null
          held_to: string | null
          id: string
          pdf_url: string | null
          status: string
          title: string
          total_opinions: number | null
          total_participants: number | null
        }
        Insert: {
          ai_issue_cards?: Json | null
          ai_year_summary?: string | null
          created_at?: string
          fiscal_year: string
          fiscal_year_label: string
          held_from?: string | null
          held_to?: string | null
          id?: string
          pdf_url?: string | null
          status?: string
          title: string
          total_opinions?: number | null
          total_participants?: number | null
        }
        Update: {
          ai_issue_cards?: Json | null
          ai_year_summary?: string | null
          created_at?: string
          fiscal_year?: string
          fiscal_year_label?: string
          held_from?: string | null
          held_to?: string | null
          id?: string
          pdf_url?: string | null
          status?: string
          title?: string
          total_opinions?: number | null
          total_participants?: number | null
        }
        Relationships: []
      }
      council_members: {
        Row: {
          aliases: string[]
          committees: string[]
          created_at: string
          district: string | null
          external_links: Json
          faction_id: string | null
          id: string
          is_active: boolean
          name: string
          name_kana: string | null
          official_profile_url: string | null
          slug: string
          sort_order: number
          term_count: number | null
          updated_at: string
        }
        Insert: {
          aliases?: string[]
          committees?: string[]
          created_at?: string
          district?: string | null
          external_links?: Json
          faction_id?: string | null
          id?: string
          is_active?: boolean
          name: string
          name_kana?: string | null
          official_profile_url?: string | null
          slug: string
          sort_order?: number
          term_count?: number | null
          updated_at?: string
        }
        Update: {
          aliases?: string[]
          committees?: string[]
          created_at?: string
          district?: string | null
          external_links?: Json
          faction_id?: string | null
          id?: string
          is_active?: boolean
          name?: string
          name_kana?: string | null
          official_profile_url?: string | null
          slug?: string
          sort_order?: number
          term_count?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "council_members_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
        ]
      }
      council_sessions: {
        Row: {
          council_url: string | null
          created_at: string
          end_date: string | null
          id: string
          is_active: boolean
          name: string
          schedule_milestones: Json | null
          slug: string | null
          start_date: string
          updated_at: string
        }
        Insert: {
          council_url?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          is_active?: boolean
          name: string
          schedule_milestones?: Json | null
          slug?: string | null
          start_date: string
          updated_at?: string
        }
        Update: {
          council_url?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          is_active?: boolean
          name?: string
          schedule_milestones?: Json | null
          slug?: string | null
          start_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      expert_registrations: {
        Row: {
          affiliation: string
          created_at: string
          email: string
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          affiliation: string
          created_at?: string
          email: string
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          affiliation?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      faction_stances: {
        Row: {
          bill_id: string
          comment: string | null
          created_at: string
          faction_id: string
          id: string
          type: Database["public"]["Enums"]["stance_type_enum"]
          updated_at: string
        }
        Insert: {
          bill_id: string
          comment?: string | null
          created_at?: string
          faction_id: string
          id?: string
          type: Database["public"]["Enums"]["stance_type_enum"]
          updated_at?: string
        }
        Update: {
          bill_id?: string
          comment?: string | null
          created_at?: string
          faction_id?: string
          id?: string
          type?: Database["public"]["Enums"]["stance_type_enum"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "faction_stances_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faction_stances_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
        ]
      }
      factions: {
        Row: {
          alternative_names: string[]
          created_at: string
          display_name: string
          id: string
          is_active: boolean
          logo_url: string | null
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          alternative_names?: string[]
          created_at?: string
          display_name: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          alternative_names?: string[]
          created_at?: string
          display_name?: string
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      general_questions: {
        Row: {
          answer_raw_text: string | null
          council_session_id: string
          created_at: string
          id: string
          member_id: string | null
          publish_status: string
          question_order: number
          question_type: string
          questioner_name: string
          questioner_number: number | null
          questioner_party: string | null
          raw_text: string | null
          session_day: number
          source_url: string | null
          summary: string | null
          topics: Json
          updated_at: string
        }
        Insert: {
          answer_raw_text?: string | null
          council_session_id: string
          created_at?: string
          id?: string
          member_id?: string | null
          publish_status?: string
          question_order?: number
          question_type?: string
          questioner_name: string
          questioner_number?: number | null
          questioner_party?: string | null
          raw_text?: string | null
          session_day?: number
          source_url?: string | null
          summary?: string | null
          topics?: Json
          updated_at?: string
        }
        Update: {
          answer_raw_text?: string | null
          council_session_id?: string
          created_at?: string
          id?: string
          member_id?: string | null
          publish_status?: string
          question_order?: number
          question_type?: string
          questioner_name?: string
          questioner_number?: number | null
          questioner_party?: string | null
          raw_text?: string | null
          session_day?: number
          source_url?: string | null
          summary?: string | null
          topics?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "general_questions_council_session_id_fkey"
            columns: ["council_session_id"]
            isOneToOne: false
            referencedRelation: "council_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "general_questions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "council_members"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_configs: {
        Row: {
          bill_id: string
          chat_model: string | null
          created_at: string
          estimated_duration: number | null
          id: string
          knowledge_source: string | null
          mode: Database["public"]["Enums"]["interview_mode_enum"]
          name: string
          status: Database["public"]["Enums"]["interview_config_status_enum"]
          themes: string[] | null
          updated_at: string
        }
        Insert: {
          bill_id: string
          chat_model?: string | null
          created_at?: string
          estimated_duration?: number | null
          id?: string
          knowledge_source?: string | null
          mode?: Database["public"]["Enums"]["interview_mode_enum"]
          name: string
          status?: Database["public"]["Enums"]["interview_config_status_enum"]
          themes?: string[] | null
          updated_at?: string
        }
        Update: {
          bill_id?: string
          chat_model?: string | null
          created_at?: string
          estimated_duration?: number | null
          id?: string
          knowledge_source?: string | null
          mode?: Database["public"]["Enums"]["interview_mode_enum"]
          name?: string
          status?: Database["public"]["Enums"]["interview_config_status_enum"]
          themes?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_configs_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          interview_session_id: string
          role: Database["public"]["Enums"]["interview_role_enum"]
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          interview_session_id: string
          role: Database["public"]["Enums"]["interview_role_enum"]
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          interview_session_id?: string
          role?: Database["public"]["Enums"]["interview_role_enum"]
        }
        Relationships: [
          {
            foreignKeyName: "interview_messages_interview_session_id_fkey"
            columns: ["interview_session_id"]
            isOneToOne: false
            referencedRelation: "interview_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_questions: {
        Row: {
          created_at: string
          follow_up_guide: string | null
          id: string
          interview_config_id: string
          question: string
          question_order: number
          quick_replies: string[] | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          follow_up_guide?: string | null
          id?: string
          interview_config_id: string
          question: string
          question_order: number
          quick_replies?: string[] | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          follow_up_guide?: string | null
          id?: string
          interview_config_id?: string
          question?: string
          question_order?: number
          quick_replies?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_questions_interview_config_id_fkey"
            columns: ["interview_config_id"]
            isOneToOne: false
            referencedRelation: "interview_configs"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_rating_feedbacks: {
        Row: {
          created_at: string
          id: string
          interview_session_id: string
          tag: Database["public"]["Enums"]["interview_feedback_tag_enum"]
        }
        Insert: {
          created_at?: string
          id?: string
          interview_session_id: string
          tag: Database["public"]["Enums"]["interview_feedback_tag_enum"]
        }
        Update: {
          created_at?: string
          id?: string
          interview_session_id?: string
          tag?: Database["public"]["Enums"]["interview_feedback_tag_enum"]
        }
        Relationships: [
          {
            foreignKeyName: "interview_rating_feedbacks_interview_session_id_fkey"
            columns: ["interview_session_id"]
            isOneToOne: false
            referencedRelation: "interview_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_report: {
        Row: {
          content_richness: Json | null
          created_at: string
          id: string
          interview_session_id: string
          is_public_by_admin: boolean
          is_public_by_user: boolean
          moderation_reasoning: string | null
          moderation_score: number | null
          moderation_status:
            | Database["public"]["Enums"]["moderation_status_enum"]
            | null
          opinions: Json | null
          role: Database["public"]["Enums"]["interview_report_role_enum"] | null
          role_description: string | null
          role_title: string | null
          stance: Database["public"]["Enums"]["stance_type_enum"] | null
          summary: string | null
          total_content_richness: number | null
          updated_at: string
        }
        Insert: {
          content_richness?: Json | null
          created_at?: string
          id?: string
          interview_session_id: string
          is_public_by_admin?: boolean
          is_public_by_user?: boolean
          moderation_reasoning?: string | null
          moderation_score?: number | null
          moderation_status?:
            | Database["public"]["Enums"]["moderation_status_enum"]
            | null
          opinions?: Json | null
          role?:
            | Database["public"]["Enums"]["interview_report_role_enum"]
            | null
          role_description?: string | null
          role_title?: string | null
          stance?: Database["public"]["Enums"]["stance_type_enum"] | null
          summary?: string | null
          total_content_richness?: number | null
          updated_at?: string
        }
        Update: {
          content_richness?: Json | null
          created_at?: string
          id?: string
          interview_session_id?: string
          is_public_by_admin?: boolean
          is_public_by_user?: boolean
          moderation_reasoning?: string | null
          moderation_score?: number | null
          moderation_status?:
            | Database["public"]["Enums"]["moderation_status_enum"]
            | null
          opinions?: Json | null
          role?:
            | Database["public"]["Enums"]["interview_report_role_enum"]
            | null
          role_description?: string | null
          role_title?: string | null
          stance?: Database["public"]["Enums"]["stance_type_enum"] | null
          summary?: string | null
          total_content_richness?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_report_interview_session_id_fkey"
            columns: ["interview_session_id"]
            isOneToOne: true
            referencedRelation: "interview_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_sessions: {
        Row: {
          archived_at: string | null
          completed_at: string | null
          created_at: string
          id: string
          interview_config_id: string
          langfuse_session_id: string | null
          rating: number | null
          started_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          archived_at?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          interview_config_id: string
          langfuse_session_id?: string | null
          rating?: number | null
          started_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          interview_config_id?: string
          langfuse_session_id?: string | null
          rating?: number | null
          started_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_sessions_interview_config_id_fkey"
            columns: ["interview_config_id"]
            isOneToOne: false
            referencedRelation: "interview_configs"
            referencedColumns: ["id"]
          },
        ]
      }
      member_report_feeds: {
        Row: {
          created_at: string
          id: string
          member_id: string
          published_at: string
          source_label: string
          title: string
          updated_at: string
          url: string
        }
        Insert: {
          created_at?: string
          id?: string
          member_id: string
          published_at: string
          source_label: string
          title: string
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          member_id?: string
          published_at?: string
          source_label?: string
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_report_feeds_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "council_members"
            referencedColumns: ["id"]
          },
        ]
      }
      press_conference_items: {
        Row: {
          created_at: string
          detail: string | null
          id: string
          item_type: string
          material_url: string | null
          order_index: number
          press_conference_id: string
          resource_urls: Json
          summary: string | null
          title: string
        }
        Insert: {
          created_at?: string
          detail?: string | null
          id?: string
          item_type: string
          material_url?: string | null
          order_index: number
          press_conference_id: string
          resource_urls?: Json
          summary?: string | null
          title: string
        }
        Update: {
          created_at?: string
          detail?: string | null
          id?: string
          item_type?: string
          material_url?: string | null
          order_index?: number
          press_conference_id?: string
          resource_urls?: Json
          summary?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "press_conference_items_press_conference_id_fkey"
            columns: ["press_conference_id"]
            isOneToOne: false
            referencedRelation: "press_conferences"
            referencedColumns: ["id"]
          },
        ]
      }
      press_conference_turns: {
        Row: {
          content: string
          created_at: string
          id: string
          order_index: number
          press_conference_item_id: string
          speaker: string
          speaker_name: string | null
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          order_index: number
          press_conference_item_id: string
          speaker: string
          speaker_name?: string | null
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          order_index?: number
          press_conference_item_id?: string
          speaker?: string
          speaker_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "press_conference_turns_press_conference_item_id_fkey"
            columns: ["press_conference_item_id"]
            isOneToOne: false
            referencedRelation: "press_conference_items"
            referencedColumns: ["id"]
          },
        ]
      }
      press_conferences: {
        Row: {
          created_at: string
          held_at: string
          id: string
          slug: string
          status: string
          title: string
          updated_at: string
          youtube_url: string | null
        }
        Insert: {
          created_at?: string
          held_at: string
          id?: string
          slug: string
          status?: string
          title: string
          updated_at?: string
          youtube_url?: string | null
        }
        Update: {
          created_at?: string
          held_at?: string
          id?: string
          slug?: string
          status?: string
          title?: string
          updated_at?: string
          youtube_url?: string | null
        }
        Relationships: []
      }
      preview_tokens: {
        Row: {
          bill_id: string
          created_at: string
          created_by: string | null
          expires_at: string
          id: string
          token: string
        }
        Insert: {
          bill_id: string
          created_at?: string
          created_by?: string | null
          expires_at: string
          id?: string
          token: string
        }
        Update: {
          bill_id?: string
          created_at?: string
          created_by?: string | null
          expires_at?: string
          id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "preview_tokens_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
        ]
      }
      report_reactions: {
        Row: {
          created_at: string
          id: string
          interview_report_id: string
          reaction_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          interview_report_id: string
          reaction_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          interview_report_id?: string
          reaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_reactions_interview_report_id_fkey"
            columns: ["interview_report_id"]
            isOneToOne: false
            referencedRelation: "interview_report"
            referencedColumns: ["id"]
          },
        ]
      }
      tags: {
        Row: {
          created_at: string
          description: string | null
          featured_priority: number | null
          id: string
          label: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          featured_priority?: number | null
          id?: string
          label: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          featured_priority?: number | null
          id?: string
          label?: string
          updated_at?: string
        }
        Relationships: []
      }
      topic_analysis_classifications: {
        Row: {
          id: string
          interview_report_id: string
          opinion_index: number
          topic_id: string
          version_id: string
        }
        Insert: {
          id?: string
          interview_report_id: string
          opinion_index: number
          topic_id: string
          version_id: string
        }
        Update: {
          id?: string
          interview_report_id?: string
          opinion_index?: number
          topic_id?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topic_analysis_classifications_interview_report_id_fkey"
            columns: ["interview_report_id"]
            isOneToOne: false
            referencedRelation: "interview_report"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topic_analysis_classifications_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topic_analysis_topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "topic_analysis_classifications_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "topic_analysis_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      topic_analysis_topics: {
        Row: {
          created_at: string
          description_md: string
          id: string
          name: string
          representative_opinions: Json
          sort_order: number
          version_id: string
        }
        Insert: {
          created_at?: string
          description_md: string
          id?: string
          name: string
          representative_opinions?: Json
          sort_order?: number
          version_id: string
        }
        Update: {
          created_at?: string
          description_md?: string
          id?: string
          name?: string
          representative_opinions?: Json
          sort_order?: number
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topic_analysis_topics_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "topic_analysis_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      topic_analysis_versions: {
        Row: {
          bill_id: string
          completed_at: string | null
          created_at: string
          current_step: string | null
          error_message: string | null
          id: string
          intermediate_results: Json | null
          phase_data: Json | null
          started_at: string | null
          status: string
          summary_md: string | null
          updated_at: string
          version: number
        }
        Insert: {
          bill_id: string
          completed_at?: string | null
          created_at?: string
          current_step?: string | null
          error_message?: string | null
          id?: string
          intermediate_results?: Json | null
          phase_data?: Json | null
          started_at?: string | null
          status?: string
          summary_md?: string | null
          updated_at?: string
          version: number
        }
        Update: {
          bill_id?: string
          completed_at?: string | null
          created_at?: string
          current_step?: string | null
          error_message?: string | null
          id?: string
          intermediate_results?: Json | null
          phase_data?: Json | null
          started_at?: string | null
          status?: string
          summary_md?: string | null
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "topic_analysis_versions_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "bills"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      bulk_publish_reports: {
        Args: {
          p_config_id: string
          p_max_moderation_score: number
          p_min_content_richness: number
        }
        Returns: number
      }
      count_bulk_publish_targets: {
        Args: {
          p_config_id: string
          p_max_moderation_score: number
          p_min_content_richness: number
        }
        Returns: number
      }
      count_public_reports_by_stance: {
        Args: { p_bill_id: string }
        Returns: {
          count: number
          stance: string
        }[]
      }
      count_reactions_by_report_ids: {
        Args: { report_ids: string[] }
        Returns: {
          cnt: number
          interview_report_id: string
          reaction_type: string
        }[]
      }
      count_sessions_by_config_ids: {
        Args: { p_config_ids: string[] }
        Returns: {
          interview_config_id: string
          session_count: number
        }[]
      }
      find_public_reports_by_bill_id_ordered_by_reactions: {
        Args: {
          p_bill_id: string
          p_limit?: number
          p_offset?: number
          p_sort_order?: string
          p_stance?: string
        }
        Returns: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["interview_report_role_enum"]
          role_title: string
          stance: Database["public"]["Enums"]["stance_type_enum"]
          summary: string
          total_content_richness: number
        }[]
      }
      find_sessions_ordered_by_helpful_count: {
        Args: {
          p_ascending?: boolean
          p_config_id: string
          p_limit?: number
          p_offset?: number
          p_role?: string
          p_stance?: string
          p_status?: string
          p_visibility?: string
        }
        Returns: {
          session_id: string
        }[]
      }
      find_sessions_ordered_by_message_count: {
        Args: {
          p_ascending?: boolean
          p_config_id: string
          p_limit?: number
          p_offset?: number
          p_role?: string
          p_stance?: string
          p_status?: string
          p_visibility?: string
        }
        Returns: {
          session_id: string
        }[]
      }
      find_sessions_ordered_by_moderation_score: {
        Args: {
          p_ascending?: boolean
          p_config_id: string
          p_limit?: number
          p_offset?: number
          p_role?: string
          p_stance?: string
          p_status?: string
          p_visibility?: string
        }
        Returns: {
          session_id: string
        }[]
      }
      find_sessions_ordered_by_total_content_richness: {
        Args: {
          p_ascending?: boolean
          p_config_id: string
          p_limit?: number
          p_offset?: number
          p_role?: string
          p_stance?: string
          p_status?: string
          p_visibility?: string
        }
        Returns: {
          session_id: string
        }[]
      }
      get_admin_users: {
        Args: never
        Returns: {
          created_at: string
          email: string
          id: string
          last_sign_in_at: string
        }[]
      }
      get_interview_message_counts: {
        Args: { session_ids: string[] }
        Returns: {
          interview_session_id: string
          message_count: number
        }[]
      }
      get_interview_statistics: {
        Args: { p_config_id: string }
        Returns: {
          avg_cost_usd: number
          avg_message_count: number
          avg_rating: number
          avg_total_content_richness: number
          completed_sessions: number
          feedback_irrelevant_questions: number
          feedback_misunderstood: number
          feedback_not_aligned: number
          feedback_other: number
          feedback_too_many_questions: number
          median_duration_seconds: number
          public_by_user_count: number
          role_daily_life_affected_count: number
          role_general_citizen_count: number
          role_subject_expert_count: number
          role_work_related_count: number
          stance_against_count: number
          stance_for_count: number
          stance_neutral_count: number
          total_cost_usd: number
          total_sessions: number
        }[]
      }
      is_admin: { Args: never; Returns: boolean }
      set_active_council_session: {
        Args: { target_session_id: string }
        Returns: undefined
      }
      sum_chat_usage_cost: {
        Args: { from_iso: string; to_iso: string }
        Returns: number
      }
    }
    Enums: {
      bill_publish_status: "draft" | "published" | "coming_soon"
      bill_status_enum:
        | "preparing"
        | "submitted"
        | "in_committee"
        | "plenary_session"
        | "approved"
        | "rejected"
        | "adopted"
        | "partially_adopted"
        | "reported"
      chat_role_enum: "user" | "system" | "assistant"
      difficulty_level_enum: "normal" | "hard"
      interview_config_status_enum: "public" | "closed"
      interview_feedback_tag_enum:
        | "irrelevant_questions"
        | "not_aligned"
        | "misunderstood"
        | "too_many_questions"
        | "other"
      interview_mode_enum: "loop" | "bulk"
      interview_report_role_enum:
        | "subject_expert"
        | "work_related"
        | "daily_life_affected"
        | "general_citizen"
      interview_role_enum: "assistant" | "user"
      moderation_status_enum: "ok" | "warning" | "ng"
      stance_type_enum:
        | "for"
        | "against"
        | "neutral"
        | "conditional_for"
        | "conditional_against"
        | "considering"
        | "continued_deliberation"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      bill_publish_status: ["draft", "published", "coming_soon"],
      bill_status_enum: [
        "preparing",
        "submitted",
        "in_committee",
        "plenary_session",
        "approved",
        "rejected",
        "adopted",
        "partially_adopted",
        "reported",
      ],
      chat_role_enum: ["user", "system", "assistant"],
      difficulty_level_enum: ["normal", "hard"],
      interview_config_status_enum: ["public", "closed"],
      interview_feedback_tag_enum: [
        "irrelevant_questions",
        "not_aligned",
        "misunderstood",
        "too_many_questions",
        "other",
      ],
      interview_mode_enum: ["loop", "bulk"],
      interview_report_role_enum: [
        "subject_expert",
        "work_related",
        "daily_life_affected",
        "general_citizen",
      ],
      interview_role_enum: ["assistant", "user"],
      moderation_status_enum: ["ok", "warning", "ng"],
      stance_type_enum: [
        "for",
        "against",
        "neutral",
        "conditional_for",
        "conditional_against",
        "considering",
        "continued_deliberation",
      ],
    },
  },
} as const

