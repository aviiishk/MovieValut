import React, { useEffect, useRef, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import Spinner from "./Spinner";
import MovieCard from "./MovieCard";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const YT_API_KEY = import.meta.env.VITE_YT_API_KEY;

const MoviePage = () => {
  const { state } = useLocation();
  const { id } = useParams();

  const iframeRef = useRef(null);

  const [movie, setMovie] = useState(state?.movie || null);
  const [isLoading, setIsLoading] = useState(!state?.movie);
  const [trailerId, setTrailerId] = useState(null);
  const [recommendations, setRecommendations] = useState([]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  // ---------------- FETCH MOVIE ----------------
  useEffect(() => {
    if (state?.movie) {
      setMovie(state.movie);
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    const fetchMovie = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `https://www.omdbapi.com/?i=${id}&apikey=${API_KEY}&plot=full`
        );
        const data = await res.json();
        if (!cancelled) setMovie(data);
      } catch (err) {
        console.error("OMDb Error:", err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchMovie();
    return () => (cancelled = true);
  }, [id, state]);

  // ---------------- FETCH TRAILER ----------------
  useEffect(() => {
    if (!movie?.Title) return;

    let cancelled = false;
    setTrailerId(null);
    setIsPlaying(false);

    const fetchTrailer = async () => {
      try {
        const query = encodeURIComponent(`${movie.Title} official trailer`);

        const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=1&type=video&q=${query}&key=${YT_API_KEY}`;

        const res = await fetch(url);
        const data = await res.json();

        if (!cancelled && data.items?.length > 0) {
          setTrailerId(data.items[0].id.videoId);
        }
      } catch (err) {
        console.error("YT Trailer Error:", err);
      }
    };

    fetchTrailer();
    return () => (cancelled = true);
  }, [movie?.Title]);

  // ---------------- RECOMMENDATION FETCH ----------------

  useEffect(() => {
    if (!movie?.Genre) return;

    const fetchRecommendations = async () => {
      try {
        const genre = movie.Genre.split(",")[0]; // take first genre
        const res = await fetch(
          `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(
            genre
          )}&type=movie`
        );
        const data = await res.json();
        if (data?.Search) {
          const filtered = data.Search.filter((m) => m.imdbID !== movie.imdbID);

          // Fetch full details for each recommended movie
          const fullDetails = await Promise.all(
            filtered.map(async (m) => {
              const detailRes = await fetch(
                `https://www.omdbapi.com/?apikey=${API_KEY}&i=${m.imdbID}&plot=short`
              );
              return detailRes.json();
            })
          );

          setRecommendations(fullDetails);
        }
      } catch (err) {
        console.error("Recommendations fetch error:", err);
      }
    };

    fetchRecommendations();
  }, [movie]);

  // ---------------- CONTROL PLAYER ----------------
  const sendCommand = (func, args = []) => {
    if (!iframeRef.current) return;
    iframeRef.current.contentWindow.postMessage(
      JSON.stringify({ event: "command", func, args }),
      "*"
    );
  };

  useEffect(() => {
    if (!trailerId) return;

    if (isPlaying) {
      setTimeout(() => sendCommand("playVideo"), 200);
    } else {
      setTimeout(() => sendCommand("pauseVideo"), 200);
    }
  }, [isPlaying, trailerId]);

  useEffect(() => {
    if (!trailerId) return;
    sendCommand("mute");
    if (!isMuted) sendCommand("unMute");
  }, [isMuted, trailerId]);

  const togglePlay = () => setIsPlaying((p) => !p);
  const toggleMute = () => setIsMuted((m) => !m);

  if (isLoading) return <Spinner />;
  if (!movie) return <p>No Movie Found</p>;

  const iframeSrc = trailerId
    ? `https://www.youtube.com/embed/${trailerId}?enablejsapi=1&controls=0&modestbranding=1&rel=0&mute=1&playsinline=1`
    : null;

  return (
    <div className="flex flex-col p-3 md:p-6 min-h-screen bg-[#0b0b0b] text-white">
      {/* ---------------- TRAILER HERO ---------------- */}
      <div className="relative w-full h-[45vh] md:h-[70vh] rounded-xl overflow-hidden shadow-2xl">
        {/* Trailer Iframe */}
        {iframeSrc ? (
          <iframe
            ref={iframeRef}
            src={iframeSrc}
            className="absolute inset-0 w-full h-full object-cover"
            title="Trailer"
            allow="autoplay; encrypted-media; fullscreen"
            allowFullScreen
          ></iframe>
        ) : (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${movie.Poster})` }}
          />
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

        {/* Play-Pause Overlay (auto fade-out) */}
        <div
          className={`
            absolute inset-0 z-30 flex items-center justify-center transition-opacity duration-700
            ${isPlaying ? "opacity-0 pointer-events-none" : "opacity-100"}
          `}
        >
          <button
            onClick={togglePlay}
            className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/30 transition shadow-xl"
          >
            {isPlaying ? (
              <svg fill="white" className="w-10 h-10" viewBox="0 0 24 24">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            ) : (
              <svg fill="white" className="w-10 h-10 pl-1" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
        </div>

        {/* Bottom-left Controls */}
        <div className="absolute bottom-6 left-6 z-40 flex items-center gap-4">
          {/* Mute Button */}
          <button
            onClick={toggleMute}
            className="p-2 rounded-full bg-black/50 hover:bg-black/70 transition"
          >
            {isMuted ? (
              <svg fill="white" className="w-6 h-6" viewBox="0 0 24 24">
                <path d="M16.5 12L19 9.5 17.6 8l-2.5 2.5L12.6 8 11 9.5l2.5 2.5L11 14.5 12.6 16l2.5-2.5 2.5 2.5L19 14.5z" />
              </svg>
            ) : (
              <svg fill="white" className="w-6 h-6" viewBox="0 0 24 24">
                <path d="M7 9v6h4l5 5V4l-5 5H7z" />
              </svg>
            )}
          </button>

          <div className="text-xs bg-black/40 px-3 py-1 rounded-full backdrop-blur-sm">
            {movie.Year} • {movie.Runtime}
          </div>
        </div>
      </div>

      {/* ---------------- MOVIE INFO ---------------- */}
      <div className="w-full flex flex-col md:flex-row gap-5 mt-6 bg-white/5 backdrop-blur-md p-5 rounded-xl border border-white/10 shadow-lg">
        <img
          src={movie.Poster}
          alt={movie.Title}
          className="w-44 md:w-56 rounded-lg shadow-xl object-cover mx-auto md:mx-0"
        />

        <div className="flex flex-col gap-4 w-full">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">{movie.Title}</h1>
              <p className="text-gray-300 text-sm">
                {movie.Year} • {movie.Genre}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-black/30 px-3 py-1 rounded-full text-sm">
                ⭐ <span>{movie.imdbRating}</span>
              </div>
              <div className="italic text-gray-300 text-sm">
                Directed by <span className="text-white">{movie.Director}</span>
              </div>
            </div>
          </div>

          <p className="text-gray-200 text-sm">{movie.Plot}</p>

          <div className="text-sm text-gray-300">
            <p>
              <span className="font-semibold text-white">Cast:</span>{" "}
              {movie.Actors}
            </p>
            <p className="mt-2">
              <span className="font-semibold text-white">Awards:</span>{" "}
              {movie.Awards}
            </p>
            <p className="mt-1">
              <span className="font-semibold text-white">Box Office:</span>{" "}
              {movie.BoxOffice}
            </p>
          </div>
        </div>
      </div>
      {/* Recommendation */}
      <section>
        {recommendations.length > 0 && (
          <div className="mt-10">
            <h2 className="text-2xl font-bold mb-4">You Might Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {recommendations.map((rec) => (
                <MovieCard key={rec.imdbID} movie={rec} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default MoviePage;
