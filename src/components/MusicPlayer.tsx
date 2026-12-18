import React, { useState, useRef, useEffect } from 'react';
import { MusicConfig, ThemeConfig } from '../types';
import { uploadCloudMedia } from '../services/mediaService';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Music,
  Heart,
  Edit2,
  X,
  ChevronUp,
  ChevronDown,
  Upload,
  Radio
} from 'lucide-react';

interface MusicPlayerProps {
  music: MusicConfig;
  theme: ThemeConfig;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onUpdateMusic: (next: MusicConfig) => void;
  isViewMode?: boolean;
}

export function parseMediaUrl(url: string) {
  if (!url) return { type: 'mp3' as const, src: '' };

  const spotifyMatch = url.match(/spotify\.com\/(track|embed\/track)\/([a-zA-Z0-9]+)/);
  if (spotifyMatch) {
    const trackId = spotifyMatch[2];
    return {
      type: 'spotify' as const,
      trackId,
      embedUrl: `https://open.spotify.com/embed/track/${trackId}?utm_source=generator&theme=0`
    };
  }

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/|music\.youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) {
    const videoId = ytMatch[1];
    return {
      type: 'youtube' as const,
      videoId,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?enablejsapi=1`
    };
  }

  return {
    type: 'mp3' as const,
    src: url
  };
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  music,
  theme,
  isPlaying,
  onTogglePlay,
  onUpdateMusic,
  isViewMode = false
}) => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasPrompted, setHasPrompted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [showUrlEdit, setShowUrlEdit] = useState(false);
  const [tempUrl, setTempUrl] = useState(music.customSongUrl);
  const [tempTitle, setTempTitle] = useState(music.customSongTitle);
  const [isUploading, setIsUploading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setTempUrl(music.customSongUrl);
    setTempTitle(music.customSongTitle);
  }, [music.customSongUrl, music.customSongTitle]);

  const playlist = music.playlist || [];
  const currentSong = playlist[currentTrackIndex] || playlist[0];
  const activeUrl = music.customSongUrl || currentSong?.audioUrl || '';
  const displayTitle = music.customSongUrl
    ? music.customSongTitle || 'Celebration Soundtrack'
    : currentSong?.title || 'Celebration Soundtrack';
  const displayArtist = music.customSongUrl
    ? music.customArtist || 'Custom Track'
    : currentSong?.artist || 'Melodic Memories';
  const displayArt = music.customSongUrl
    ? music.customAlbumArt || currentSong?.albumArt
    : currentSong?.albumArt;

  const parsedMedia = parseMediaUrl(activeUrl);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  useEffect(() => {
    if (parsedMedia.type !== 'mp3' || !audioRef.current || !music.enabled) return;
    if (isPlaying) {
      audioRef.current.play().catch((err) => {
        console.warn('Playback requires user interaction:', err);
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex, music.customSongUrl, parsedMedia.type, music.enabled]);

  if (!music.enabled) {
    return null;
  }

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    setCurrentTime(audioRef.current.currentTime);
    setDuration(audioRef.current.duration || 0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) audioRef.current.currentTime = time;
  };

  const handlePrev = () => {
    if (!playlist.length) return;
    setCurrentTrackIndex((prev) => (prev === 0 ? playlist.length - 1 : prev - 1));
  };

  const handleNext = () => {
    if (!playlist.length) return;
    setCurrentTrackIndex((prev) => (prev === playlist.length - 1 ? 0 : prev + 1));
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleSaveCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateMusic({
      ...music,
      customSongUrl: tempUrl.trim(),
      customSongTitle: tempTitle.trim() || music.customSongTitle
    });
    setShowUrlEdit(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const url = await uploadCloudMedia(file, 'audio');
      onUpdateMusic({
        ...music,
        customSongUrl: url,
        customSongTitle: tempTitle.trim() || file.name.replace(/\.[^/.]+$/, '')
      });
      setTempUrl(url);
      setShowUrlEdit(false);
    } catch (err: any) {
      console.error('Audio upload failed:', err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-sm w-[calc(100vw-2rem)] font-sans-modern">
      {parsedMedia.type === 'mp3' && parsedMedia.src && (
        <audio
          ref={audioRef}
          src={parsedMedia.src}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleNext}
        />
      )}

      {/* Non-Autoplay Prompt Banner (only plays when user clicks) */}
      {!isPlaying && hasPrompted && (
        <div
          className="mb-2 glass-card p-3 shadow-xl flex items-center justify-between gap-2"
          style={{ color: theme.textColor }}
        >
          <div className="flex items-center gap-2 text-xs font-medium">
            <Heart
              className="w-4 h-4 shrink-0"
              style={{ color: theme.secondaryAccentColor, fill: theme.secondaryAccentColor }}
            />
            <span className="truncate">Tap to play celebration music</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => {
                onTogglePlay();
                setHasPrompted(false);
              }}
              className="px-3 py-1 cel-btn-primary text-xs font-semibold shadow"
            >
              Play
            </button>
            <button
              onClick={() => setHasPrompted(false)}
              className="p-1 opacity-70 hover:opacity-100"
              aria-label="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Player Box */}
      <div
        className="glass-card p-3 shadow-2xl"
        style={{ color: theme.textColor }}
      >
        {parsedMedia.type === 'spotify' ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-1" style={{ color: theme.accentColor }}>
                <Radio className="w-3.5 h-3.5" /> Spotify Player
              </span>
              {!isViewMode && (
                <button
                  onClick={() => setShowUrlEdit(!showUrlEdit)}
                  className="text-[11px] hover:underline"
                  style={{ color: theme.accentColor }}
                >
                  Change Song
                </button>
              )}
            </div>
            <iframe
              src={parsedMedia.embedUrl}
              width="100%"
              height="152"
              allow="encrypted-media; picture-in-picture"
              loading="lazy"
              className="rounded-xl border border-white/10"
              title="Spotify Music Player"
            />
          </div>
        ) : parsedMedia.type === 'youtube' ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-1" style={{ color: theme.accentColor }}>
                <Radio className="w-3.5 h-3.5" /> YouTube Player
              </span>
              {!isViewMode && (
                <button
                  onClick={() => setShowUrlEdit(!showUrlEdit)}
                  className="text-[11px] hover:underline"
                  style={{ color: theme.accentColor }}
                >
                  Change Song
                </button>
              )}
            </div>
            <iframe
              src={parsedMedia.embedUrl}
              width="100%"
              height="180"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="rounded-xl border border-white/10"
              title="YouTube Music Player"
            />
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-white/20 shadow bg-black/20">
                  {displayArt ? (
                    <img
                      src={displayArt}
                      alt={displayTitle}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${isPlaying ? 'animate-spin-slow' : ''}`}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Music className="w-4 h-4" />
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{displayTitle}</p>
                  <p className="text-[11px] truncate" style={{ color: theme.mutedTextColor }}>
                    {displayArtist}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={onTogglePlay}
                  className="p-2.5 cel-btn-primary shadow hover:scale-105 active:scale-95 transition-all"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                </button>

                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="p-2 rounded-lg hover:bg-white/10"
                  title="Expand Controls"
                >
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isExpanded && (
              <div className="mt-3 pt-3 border-t border-white/10 space-y-3">
                <div>
                  <input
                    type="range"
                    min={0}
                    max={duration || 100}
                    value={currentTime}
                    onChange={handleSeek}
                    className="w-full h-1.5 rounded-lg cursor-pointer accent-amber-400"
                  />
                  <div
                    className="flex justify-between text-[10px] mt-1 tabular-nums"
                    style={{ color: theme.mutedTextColor }}
                  >
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button onClick={handlePrev} className="p-1.5 rounded-lg hover:bg-white/10">
                      <SkipBack className="w-4 h-4" />
                    </button>
                    <button onClick={handleNext} className="p-1.5 rounded-lg hover:bg-white/10">
                      <SkipForward className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button onClick={() => setIsMuted(!isMuted)} className="p-1">
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={isMuted ? 0 : volume}
                      onChange={(e) => {
                        setVolume(parseFloat(e.target.value));
                        setIsMuted(false);
                      }}
                      className="w-16 h-1 rounded cursor-pointer accent-amber-400"
                    />
                  </div>

                  {!isViewMode && (
                    <button
                      onClick={() => setShowUrlEdit(!showUrlEdit)}
                      className="p-1.5 rounded-lg hover:bg-white/10"
                      style={{ color: theme.accentColor }}
                      title="Change Music"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {showUrlEdit && !isViewMode && (
          <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold" style={{ color: theme.accentColor }}>
              <span>Customize Music</span>
              <button onClick={() => setShowUrlEdit(false)}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-black/20 rounded-xl p-2.5 border border-white/10">
              <label className="text-[11px] font-medium mb-1 flex items-center gap-1">
                <Upload className="w-3 h-3" style={{ color: theme.accentColor }} /> Upload MP3 Audio
              </label>
              <input
                type="file"
                accept="audio/*,.mp3,.m4a,.wav,.ogg"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="block w-full text-[11px] file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-semibold file:bg-amber-500 file:text-rose-950 cursor-pointer"
              />
              {isUploading && <p className="text-[10px] text-amber-300 mt-1">Uploading audio...</p>}
            </div>

            <form onSubmit={handleSaveCustomUrl} className="space-y-2">
              <input
                type="text"
                placeholder="Song Title"
                value={tempTitle}
                onChange={(e) => setTempTitle(e.target.value)}
                className="w-full bg-black/30 border border-white/20 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Paste MP3, Spotify, or YouTube URL"
                value={tempUrl}
                onChange={(e) => setTempUrl(e.target.value)}
                className="w-full bg-black/30 border border-white/20 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUrlEdit(false)}
                  className="px-2.5 py-1 text-[10px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1 cel-btn-primary text-[10px] font-bold shadow"
                >
                  Apply Song
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
