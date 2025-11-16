import React from "react";
import { Route, Router, Routes } from "react-router-dom";
import Home from "./pages/Home";
import MoviePage from "./components/MoviePage";
import Layout from "./components/Layout";

const App = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/movie/:id" element={<MoviePage />} />
      </Route>
    </Routes>
  );
};

export default App;
