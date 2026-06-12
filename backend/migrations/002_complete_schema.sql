-- CineWave Complete Schema
-- This migration creates all tables for the video streaming platform

-- Drop existing tables if they exist (for testing)
-- DROP TABLE IF EXISTS creators_revenue CASCADE;
-- DROP TABLE IF EXISTS reports CASCADE;
-- DROP TABLE IF EXISTS monetisation CASCADE;
-- DROP TABLE IF EXISTS downloads CASCADE;
-- DROP TABLE IF EXISTS devices CASCADE;
-- DROP TABLE IF EXISTS reactions CASCADE;
-- DROP TABLE IF EXISTS comments CASCADE;
-- DROP TABLE IF EXISTS playlist_items CASCADE;
-- DROP TABLE IF EXISTS playlists CASCADE;
-- DROP TABLE IF EXISTS watch_progress CASCADE;
-- DROP TABLE IF EXISTS watch_events CASCADE;
-- DROP TABLE IF EXISTS subscriptions CASCADE;
-- DROP TABLE IF EXISTS video_embeddings CASCADE;
-- DROP TABLE IF EXISTS video_tags CASCADE;
-- DROP TABLE IF EXISTS video_chapters CASCADE;
-- DROP TABLE IF EXISTS video_subtitles CASCADE;
-- DROP TABLE IF EXISTS video_renditions CASCADE;
-- DROP TABLE IF EXISTS videos CASCADE;
-- DROP TABLE IF EXISTS categories CASCADE;
-- DROP TABLE IF EXISTS channels CASCADE;
-- DROP TABLE IF EXISTS users CASCADE;

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.users (
  id bigserial PRIMARY KEY,
  email character varying NOT NULL UNIQUE,
  name character varying NOT NULL,
  avatar_url text,
  age integer,
  country character varying,
  default_quality character varying DEFAULT 'AUTO' CHECK (default_quality IN ('AUTO', '480', '720', '1080', '4K')),
  created_at timestamp without time zone DEFAULT now()
);

-- ============================================
-- CHANNELS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.channels (
  id bigserial PRIMARY KEY,
  owner_user_id bigint,
  handle character varying NOT NULL UNIQUE,
  name character varying NOT NULL,
  description text,
  avatar_url text,
  banner_url text,
  subscriber_count integer DEFAULT 0,
  total_views bigint DEFAULT 0,
  monetisation_enabled boolean DEFAULT false,
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT channels_owner_user_id_fkey FOREIGN KEY (owner_user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

-- ============================================
-- CATEGORIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.categories (
  id bigserial PRIMARY KEY,
  name character varying NOT NULL UNIQUE,
  slug character varying NOT NULL UNIQUE,
  parent_id bigint,
  CONSTRAINT categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.categories(id) ON DELETE CASCADE
);

-- ============================================
-- VIDEOS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.videos (
  id bigserial PRIMARY KEY,
  channel_id bigint,
  title character varying NOT NULL,
  description text,
  slug character varying NOT NULL UNIQUE,
  status character varying DEFAULT 'UPLOADING' CHECK (status IN ('UPLOADING', 'TRANSCODING', 'READY', 'BLOCKED', 'DELETED')),
  visibility character varying DEFAULT 'PUBLIC' CHECK (visibility IN ('PUBLIC', 'UNLISTED', 'PRIVATE', 'SCHEDULED')),
  category_id bigint,
  duration_s integer CHECK (duration_s <= 43200),
  age_restricted boolean DEFAULT false,
  language character(2),
  original_filename character varying,
  original_size_bytes bigint CHECK (original_size_bytes <= 137438953472),
  hls_master_url text,
  dash_master_url text,
  thumbnail_url text,
  preview_sprite_url text,
  view_count bigint DEFAULT 0,
  like_count integer DEFAULT 0,
  dislike_count integer DEFAULT 0,
  published_at timestamp without time zone,
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT videos_channel_id_fkey FOREIGN KEY (channel_id) REFERENCES public.channels(id) ON DELETE CASCADE,
  CONSTRAINT videos_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL
);

-- ============================================
-- VIDEO RENDITIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.video_renditions (
  video_id bigint NOT NULL,
  height integer NOT NULL,
  width integer,
  bitrate_kbps integer,
  codec character varying,
  url text,
  PRIMARY KEY (video_id, height),
  CONSTRAINT video_renditions_video_id_fkey FOREIGN KEY (video_id) REFERENCES public.videos(id) ON DELETE CASCADE
);

-- ============================================
-- VIDEO SUBTITLES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.video_subtitles (
  id bigserial PRIMARY KEY,
  video_id bigint,
  lang character(2),
  url text,
  source character varying CHECK (source IN ('UPLOADED', 'AUTO')),
  is_default boolean DEFAULT false,
  CONSTRAINT video_subtitles_video_id_fkey FOREIGN KEY (video_id) REFERENCES public.videos(id) ON DELETE CASCADE
);

-- ============================================
-- VIDEO CHAPTERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.video_chapters (
  video_id bigint NOT NULL,
  ts_s integer NOT NULL,
  title character varying,
  PRIMARY KEY (video_id, ts_s),
  CONSTRAINT video_chapters_video_id_fkey FOREIGN KEY (video_id) REFERENCES public.videos(id) ON DELETE CASCADE
);

-- ============================================
-- VIDEO TAGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.video_tags (
  video_id bigint NOT NULL,
  tag character varying NOT NULL,
  PRIMARY KEY (video_id, tag),
  CONSTRAINT video_tags_video_id_fkey FOREIGN KEY (video_id) REFERENCES public.videos(id) ON DELETE CASCADE
);

-- ============================================
-- VIDEO EMBEDDINGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.video_embeddings (
  video_id bigint NOT NULL PRIMARY KEY,
  embedding vector(1536),
  CONSTRAINT video_embeddings_video_id_fkey FOREIGN KEY (video_id) REFERENCES public.videos(id) ON DELETE CASCADE
);

-- ============================================
-- SUBSCRIPTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.subscriptions (
  subscriber_id bigint NOT NULL,
  channel_id bigint NOT NULL,
  notify character varying DEFAULT 'PERSONALIZED' CHECK (notify IN ('NONE', 'PERSONALIZED', 'ALL')),
  subscribed_at timestamp without time zone DEFAULT now(),
  PRIMARY KEY (subscriber_id, channel_id),
  CONSTRAINT subscriptions_subscriber_id_fkey FOREIGN KEY (subscriber_id) REFERENCES public.users(id) ON DELETE CASCADE,
  CONSTRAINT subscriptions_channel_id_fkey FOREIGN KEY (channel_id) REFERENCES public.channels(id) ON DELETE CASCADE
);

-- ============================================
-- WATCH EVENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.watch_events (
  id bigserial PRIMARY KEY,
  user_id bigint,
  video_id bigint,
  started_at timestamp without time zone,
  ended_at timestamp without time zone,
  watched_seconds integer,
  device character varying,
  country character varying,
  CONSTRAINT watch_events_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE,
  CONSTRAINT watch_events_video_id_fkey FOREIGN KEY (video_id) REFERENCES public.videos(id) ON DELETE CASCADE
);

-- ============================================
-- WATCH PROGRESS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.watch_progress (
  user_id bigint NOT NULL,
  video_id bigint NOT NULL,
  position_s integer,
  updated_at timestamp without time zone DEFAULT now(),
  PRIMARY KEY (user_id, video_id),
  CONSTRAINT watch_progress_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE,
  CONSTRAINT watch_progress_video_id_fkey FOREIGN KEY (video_id) REFERENCES public.videos(id) ON DELETE CASCADE
);

-- ============================================
-- PLAYLISTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.playlists (
  id bigserial PRIMARY KEY,
  owner_id bigint,
  name character varying,
  visibility character varying,
  position integer,
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT playlists_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE CASCADE
);

-- ============================================
-- PLAYLIST ITEMS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.playlist_items (
  playlist_id bigint NOT NULL,
  video_id bigint NOT NULL,
  position integer,
  added_at timestamp without time zone DEFAULT now(),
  PRIMARY KEY (playlist_id, video_id),
  CONSTRAINT playlist_items_playlist_id_fkey FOREIGN KEY (playlist_id) REFERENCES public.playlists(id) ON DELETE CASCADE,
  CONSTRAINT playlist_items_video_id_fkey FOREIGN KEY (video_id) REFERENCES public.videos(id) ON DELETE CASCADE
);

-- ============================================
-- COMMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.comments (
  id bigserial PRIMARY KEY,
  video_id bigint,
  user_id bigint,
  parent_id bigint,
  body text NOT NULL,
  like_count integer DEFAULT 0,
  pinned boolean DEFAULT false,
  hidden boolean DEFAULT false,
  created_at timestamp without time zone DEFAULT now(),
  CONSTRAINT comments_video_id_fkey FOREIGN KEY (video_id) REFERENCES public.videos(id) ON DELETE CASCADE,
  CONSTRAINT comments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE,
  CONSTRAINT comments_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.comments(id) ON DELETE CASCADE
);

-- ============================================
-- REACTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.reactions (
  user_id bigint NOT NULL,
  video_id bigint NOT NULL,
  type character varying CHECK (type IN ('LIKE', 'DISLIKE')),
  PRIMARY KEY (user_id, video_id),
  CONSTRAINT reactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE,
  CONSTRAINT reactions_video_id_fkey FOREIGN KEY (video_id) REFERENCES public.videos(id) ON DELETE CASCADE
);

-- ============================================
-- DEVICES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.devices (
  id bigserial PRIMARY KEY,
  user_id bigint,
  type character varying,
  last_active_at timestamp without time zone,
  CONSTRAINT devices_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

-- ============================================
-- DOWNLOADS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.downloads (
  user_id bigint NOT NULL,
  video_id bigint NOT NULL,
  expires_at timestamp without time zone,
  license_key_hash text,
  PRIMARY KEY (user_id, video_id),
  CONSTRAINT downloads_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE,
  CONSTRAINT downloads_video_id_fkey FOREIGN KEY (video_id) REFERENCES public.videos(id) ON DELETE CASCADE
);

-- ============================================
-- MONETISATION TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.monetisation (
  channel_id bigint NOT NULL PRIMARY KEY,
  status character varying DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'SUSPENDED')),
  threshold_met_at timestamp without time zone,
  payout_method character varying,
  revenue_share numeric DEFAULT 0.70,
  CONSTRAINT monetisation_channel_id_fkey FOREIGN KEY (channel_id) REFERENCES public.channels(id) ON DELETE CASCADE
);

-- ============================================
-- REPORTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.reports (
  id bigserial PRIMARY KEY,
  video_id bigint,
  reporter_id bigint,
  reason text,
  status character varying,
  decided_at timestamp without time zone,
  action character varying,
  CONSTRAINT reports_video_id_fkey FOREIGN KEY (video_id) REFERENCES public.videos(id) ON DELETE CASCADE,
  CONSTRAINT reports_reporter_id_fkey FOREIGN KEY (reporter_id) REFERENCES public.users(id) ON DELETE CASCADE
);

-- ============================================
-- CREATORS REVENUE TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS public.creators_revenue (
  channel_id bigint NOT NULL,
  period date NOT NULL,
  revenue_inr numeric,
  status character varying,
  PRIMARY KEY (channel_id, period),
  CONSTRAINT creators_revenue_channel_id_fkey FOREIGN KEY (channel_id) REFERENCES public.channels(id) ON DELETE CASCADE
);

-- ============================================
-- CREATE INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_channels_owner ON public.channels(owner_user_id);
CREATE INDEX IF NOT EXISTS idx_videos_channel ON public.videos(channel_id);
CREATE INDEX IF NOT EXISTS idx_videos_category ON public.videos(category_id);
CREATE INDEX IF NOT EXISTS idx_videos_status ON public.videos(status);
CREATE INDEX IF NOT EXISTS idx_watch_events_user ON public.watch_events(user_id);
CREATE INDEX IF NOT EXISTS idx_watch_events_video ON public.watch_events(video_id);
CREATE INDEX IF NOT EXISTS idx_comments_video ON public.comments(video_id);
CREATE INDEX IF NOT EXISTS idx_comments_user ON public.comments(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON public.subscriptions(subscriber_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_channel ON public.subscriptions(channel_id);
