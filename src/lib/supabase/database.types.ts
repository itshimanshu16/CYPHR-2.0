export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type AppRole = 'user' | 'moderator' | 'admin' | 'super_admin'
export type ContentStatus = 'draft' | 'published' | 'hidden'
export type ReleaseType =
  'single' | 'album_track' | 'ep_track' | 'mixtape_track' | 'freestyle' | 'cypher' | 'diss_track'
export type SongArtistRole = 'main' | 'featured'
export type MusicProvider = 'spotify' | 'youtube' | 'apple_music' | 'soundcloud'
export type RatingVerdict =
  'banger' | 'on_repeat' | 'hits_different' | 'solid_track' | 'not_my_vibe' | 'didnt_hit'
export type PostCategory =
  'releases' | 'lyrics_bars' | 'artists' | 'beef_diss' | 'underground' | 'opinions' | 'culture'
export type CommentTargetType = 'post' | 'song'
export type ReportTargetType = 'post' | 'comment' | 'review'
export type ReportReason =
  'spam' | 'harassment' | 'hate' | 'misinformation' | 'impersonation' | 'copyright' | 'other'
export type ReportStatus = 'open' | 'dismissed' | 'actioned'
export type BeefStatus = 'ongoing' | 'inactive' | 'resolved'
export type ClaimType =
  'documented_fact' | 'public_statement' | 'media_report' | 'lyric_reference' | 'allegation'
export type DatePrecision = 'day' | 'month' | 'year' | 'approx'

/**
 * Hand-maintained types matching supabase/migrations/20261226* and 20261227*.
 * Regenerate via Supabase CLI once local/CI type generation is added.
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string | null
          display_name: string
          avatar_url: string | null
          bio: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username?: string | null
          display_name: string
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          username?: string | null
          display_name?: string
          avatar_url?: string | null
          bio?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          user_id: string
          role: AppRole
          granted_at: string
          granted_by: string | null
        }
        Insert: {
          id?: string
          user_id: string
          role?: AppRole
          granted_at?: string
          granted_by?: string | null
        }
        Update: {
          role?: AppRole
          granted_by?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          id: string
          actor_id: string | null
          action: string
          target_type: string
          target_id: string | null
          reason: string | null
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          actor_id?: string | null
          action: string
          target_type: string
          target_id?: string | null
          reason?: string | null
          metadata?: Json
          created_at?: string
        }
        Update: never
        Relationships: []
      }
      artists: {
        Row: {
          id: string
          slug: string
          name: string
          bio: string | null
          city: string | null
          country: string | null
          languages: string[]
          image_url: string | null
          status: ContentStatus
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          bio?: string | null
          city?: string | null
          country?: string | null
          languages?: string[]
          image_url?: string | null
          status?: ContentStatus
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          slug?: string
          name?: string
          bio?: string | null
          city?: string | null
          country?: string | null
          languages?: string[]
          image_url?: string | null
          status?: ContentStatus
          updated_at?: string
        }
        Relationships: []
      }
      songs: {
        Row: {
          id: string
          slug: string
          title: string
          release_date: string | null
          release_type: ReleaseType
          language: string
          producer_credits: string | null
          lyricist_credits: string | null
          cover_url: string | null
          status: ContentStatus
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          release_date?: string | null
          release_type?: ReleaseType
          language: string
          producer_credits?: string | null
          lyricist_credits?: string | null
          cover_url?: string | null
          status?: ContentStatus
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          slug?: string
          title?: string
          release_date?: string | null
          release_type?: ReleaseType
          language?: string
          producer_credits?: string | null
          lyricist_credits?: string | null
          cover_url?: string | null
          status?: ContentStatus
          updated_at?: string
        }
        Relationships: []
      }
      song_artists: {
        Row: {
          song_id: string
          artist_id: string
          role: SongArtistRole
          position: number
        }
        Insert: {
          song_id: string
          artist_id: string
          role?: SongArtistRole
          position?: number
        }
        Update: {
          role?: SongArtistRole
          position?: number
        }
        Relationships: []
      }
      song_external_links: {
        Row: {
          id: string
          song_id: string
          provider: MusicProvider
          url: string
          created_at: string
        }
        Insert: {
          id?: string
          song_id: string
          provider: MusicProvider
          url: string
          created_at?: string
        }
        Update: {
          provider?: MusicProvider
          url?: string
        }
        Relationships: []
      }
      ratings: {
        Row: {
          id: string
          song_id: string
          user_id: string
          score: number
          verdict: RatingVerdict | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          song_id: string
          user_id: string
          score: number
          verdict?: RatingVerdict | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          score?: number
          verdict?: RatingVerdict | null
          updated_at?: string
        }
        Relationships: []
      }
      reaction_tags: {
        Row: {
          slug: string
          label: string
          category: 'lyrics' | 'flow' | 'beat' | 'hook' | 'vibe' | 'critical'
          sort_order: number
          is_active: boolean
        }
        Insert: {
          slug: string
          label: string
          category: 'lyrics' | 'flow' | 'beat' | 'hook' | 'vibe' | 'critical'
          sort_order?: number
          is_active?: boolean
        }
        Update: {
          label?: string
          category?: 'lyrics' | 'flow' | 'beat' | 'hook' | 'vibe' | 'critical'
          sort_order?: number
          is_active?: boolean
        }
        Relationships: []
      }
      rating_tags: {
        Row: {
          rating_id: string
          tag_slug: string
          created_at: string
        }
        Insert: {
          rating_id: string
          tag_slug: string
          created_at?: string
        }
        Update: never
        Relationships: []
      }
      reviews: {
        Row: {
          id: string
          song_id: string
          user_id: string
          body: string
          status: ContentStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          song_id: string
          user_id: string
          body: string
          status?: ContentStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          body?: string
          status?: ContentStatus
          updated_at?: string
        }
        Relationships: []
      }
      review_reactions: {
        Row: {
          review_id: string
          user_id: string
          created_at: string
        }
        Insert: {
          review_id: string
          user_id: string
          created_at?: string
        }
        Update: never
        Relationships: []
      }
      posts: {
        Row: {
          id: string
          user_id: string
          category: PostCategory
          body: string
          linked_song_id: string | null
          linked_artist_id: string | null
          status: ContentStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category?: PostCategory
          body: string
          linked_song_id?: string | null
          linked_artist_id?: string | null
          status?: ContentStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          body?: string
          status?: ContentStatus
          updated_at?: string
        }
        Relationships: []
      }
      post_reactions: {
        Row: {
          post_id: string
          user_id: string
          created_at: string
        }
        Insert: {
          post_id: string
          user_id: string
          created_at?: string
        }
        Update: never
        Relationships: []
      }
      comments: {
        Row: {
          id: string
          user_id: string
          target_type: CommentTargetType
          target_id: string
          parent_comment_id: string | null
          body: string
          status: ContentStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          target_type: CommentTargetType
          target_id: string
          parent_comment_id?: string | null
          body: string
          status?: ContentStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: ContentStatus
          updated_at?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          id: string
          reporter_id: string
          target_type: ReportTargetType
          target_id: string
          reason: ReportReason
          details: string | null
          status: ReportStatus
          resolved_by: string | null
          resolved_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          reporter_id: string
          target_type: ReportTargetType
          target_id: string
          reason: ReportReason
          details?: string | null
          status?: ReportStatus
          resolved_by?: string | null
          resolved_at?: string | null
          created_at?: string
        }
        Update: {
          status?: ReportStatus
          resolved_by?: string | null
          resolved_at?: string | null
        }
        Relationships: []
      }
      beefs: {
        Row: {
          id: string
          slug: string
          title: string
          summary: string
          origin_context: string | null
          period_label: string | null
          status: BeefStatus
          content_status: ContentStatus
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          summary: string
          origin_context?: string | null
          period_label?: string | null
          status?: BeefStatus
          content_status?: ContentStatus
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          slug?: string
          title?: string
          summary?: string
          origin_context?: string | null
          period_label?: string | null
          status?: BeefStatus
          content_status?: ContentStatus
          updated_at?: string
        }
        Relationships: []
      }
      beef_artists: {
        Row: {
          beef_id: string
          artist_id: string
          side_label: string | null
        }
        Insert: {
          beef_id: string
          artist_id: string
          side_label?: string | null
        }
        Update: {
          side_label?: string | null
        }
        Relationships: []
      }
      beef_tracks: {
        Row: {
          beef_id: string
          song_id: string
          context_note: string | null
          position: number
        }
        Insert: {
          beef_id: string
          song_id: string
          context_note?: string | null
          position?: number
        }
        Update: {
          context_note?: string | null
          position?: number
        }
        Relationships: []
      }
      beef_timeline_events: {
        Row: {
          id: string
          beef_id: string
          event_date: string | null
          date_precision: DatePrecision
          title: string
          summary: string
          claim_type: ClaimType
          source_title: string | null
          source_url: string | null
          position: number
          created_at: string
        }
        Insert: {
          id?: string
          beef_id: string
          event_date?: string | null
          date_precision?: DatePrecision
          title: string
          summary: string
          claim_type?: ClaimType
          source_title?: string | null
          source_url?: string | null
          position?: number
          created_at?: string
        }
        Update: {
          event_date?: string | null
          date_precision?: DatePrecision
          title?: string
          summary?: string
          claim_type?: ClaimType
          source_title?: string | null
          source_url?: string | null
          position?: number
        }
        Relationships: []
      }
      beef_polls: {
        Row: {
          id: string
          beef_id: string
          question: string
          options: string[]
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          beef_id: string
          question: string
          options: string[]
          is_active?: boolean
          created_at?: string
        }
        Update: {
          question?: string
          options?: string[]
          is_active?: boolean
        }
        Relationships: []
      }
      beef_poll_votes: {
        Row: {
          poll_id: string
          user_id: string
          option_index: number
          created_at: string
        }
        Insert: {
          poll_id: string
          user_id: string
          option_index: number
          created_at?: string
        }
        Update: {
          option_index?: number
        }
        Relationships: []
      }
      song_rating_aggregates: {
        Row: {
          song_id: string
          rating_count: number
          rating_sum: number
          average_score: number | null
          dist_1: number
          dist_2: number
          dist_3: number
          dist_4: number
          dist_5: number
          dist_6: number
          dist_7: number
          dist_8: number
          dist_9: number
          dist_10: number
          updated_at: string
        }
        Insert: {
          song_id: string
          rating_count?: number
          rating_sum?: number
          average_score?: number | null
          dist_1?: number
          dist_2?: number
          dist_3?: number
          dist_4?: number
          dist_5?: number
          dist_6?: number
          dist_7?: number
          dist_8?: number
          dist_9?: number
          dist_10?: number
          updated_at?: string
        }
        Update: {
          rating_count?: number
          rating_sum?: number
          average_score?: number | null
          dist_1?: number
          dist_2?: number
          dist_3?: number
          dist_4?: number
          dist_5?: number
          dist_6?: number
          dist_7?: number
          dist_8?: number
          dist_9?: number
          dist_10?: number
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      has_role: {
        Args: {
          _user_id: string
          _role: AppRole
        }
        Returns: boolean
      }
      record_admin_audit: {
        Args: {
          _action: string
          _target_type: string
          _target_id?: string | null
          _reason?: string | null
          _metadata?: Json
        }
        Returns: undefined
      }
      get_song_jantas_take: {
        Args: {
          _song_id: string
        }
        Returns: Json
      }
      record_staff_audit: {
        Args: {
          _action: string
          _target_type: string
          _target_id?: string | null
          _reason?: string | null
          _metadata?: Json
        }
        Returns: undefined
      }
      get_beef_poll_results: {
        Args: {
          _poll_id: string
        }
        Returns: Json
      }
    }
    Enums: {
      app_role: AppRole
      content_status: ContentStatus
      release_type: ReleaseType
      song_artist_role: SongArtistRole
      music_provider: MusicProvider
      rating_verdict: RatingVerdict
      post_category: PostCategory
      comment_target_type: CommentTargetType
      report_target_type: ReportTargetType
      report_reason: ReportReason
      report_status: ReportStatus
      beef_status: BeefStatus
      claim_type: ClaimType
      date_precision: DatePrecision
    }
    CompositeTypes: Record<string, never>
  }
}
