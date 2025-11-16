import React from "react";
import { useNavigate } from "react-router-dom";




const MovieCard = ({ movie }) => {

  const { Title, Poster, Year, imdbRating, Genre, imdbID } = movie;

  const navigate = useNavigate();

  return (
    <div className="movie-card" onClick={()=>navigate(`/movie/${imdbID}`,{state:{movie}})}>
      <img src={Poster} alt="Movie Img" />
      <div className="mt-4">
        <h3>{Title}</h3>
        <div className="flex justify-between text-neutral-200 text-sm">
          <p>{Genre}</p>
          <p className="year font-semibold">{Year}</p>
        </div>

        <div className="content">
          <div className="rating flex items-center justify-between">
            {/* Left Section: Star + Number */}
            <div className="flex items-center gap-2">
              <img src="/public/star.svg" className="w-4 h-4" alt="star" />
              <p className="text-sm font-medium">
                {imdbRating ? imdbRating : "N/A"}
              </p>
            </div>
            {/* Right Section: IMDb Logo */}
            <img className="w-7 h-6 opacity-90" src="/public/imdb.png" alt="imdb" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
