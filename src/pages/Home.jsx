import React, { useEffect, useState } from "react";
import { useDebounce } from "react-use";
import Search from "../components/Search";
import Spinner from "../components/Spinner";
import defaultIMDB from "../defaultIMDB";
import MovieCard from "../components/MovieCard";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setisLoading] = useState(false);
  const [movieList, setMovieList] = useState([]);
  const [debouncedSearchTerm, setdebouncedSearchTerm] = useState("");

  //Optimizing the search input with debounce
  useDebounce(
    () => {
      setdebouncedSearchTerm(searchTerm);
    },
    500,
    [searchTerm]
  );

  const fetchMovieById = async (id) => {
    setisLoading(true);
    setErrorMessage("");
    try {
      const response = await fetch(
        `https://www.omdbapi.com/?i=${id}&apikey=${API_KEY}&plot=full`
      );
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching movie by ID:", error);
      return null;
    }finally {
      setisLoading(false);
    }
  };

  const fetchDefaultMovies = async () => {
    const promises = defaultIMDB.map((id) => fetchMovieById(id));
    const movies = await Promise.all(promises);
    console.log(movies);
    setMovieList(movies.filter((m) => m && m.Response !== "False"));
  };

  const fetchMovies = async (query) => {
    setisLoading(true);
    setErrorMessage("");
    try {
      const response = await fetch(
        `https://www.omdbapi.com/?t=${encodeURIComponent(
          query
        )}&apikey=${API_KEY}&plot=full`
      );

      const data = await response.json();

      if (data.Response === "False") {
        setErrorMessage(data.Error || "Movie not found");
        setMovieList([]);
        return;
      }
      setMovieList([data] || []);
      setErrorMessage("");
    } catch (error) {
      console.error("Error fetching movies:", error);
      setErrorMessage("Something went wrong");
      setMovieList([]);
    } finally {
      setisLoading(false);
    }
  };

  useEffect(() => {
    if (debouncedSearchTerm.trim() === "") {
      fetchDefaultMovies();
    } else {
      fetchMovies(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm]);

  return (
    <main>
      <div className="wrapper">
        <header>
          <img src="./hero.png" alt="hero-banner" />
          <h1>
            Find <span className="text-gradient">Movies</span> You'll enjoy
            without Hassle.
          </h1>
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </header>

        <section className="all-movies">
          <h2>Top Rated Movies</h2>
          {isLoading ? (
            <Spinner />
          ) : errorMessage ? (
            <p className="text-red-500">{errorMessage}</p>
          ) : (
            <ul>
              {movieList.map((movie) => (
                <MovieCard key={movie.imdbID} movie={movie} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

export default Home;
