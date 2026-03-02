import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export const getCountries = () =>
  api.get("/countries").then((r) => r.data);

export const getIndicators = () =>
  api.get("/indicators").then((r) => r.data);

export const compareCountries = ({ countries, indicator, startYear, endYear }) =>
  api
    .get("/compare", {
      params: {
        countries: countries.join(","),
        indicator,
        startYear,
        endYear,
      },
    })
    .then((r) => r.data);

export const getLatest = ({ indicator, countries }) =>
  api
    .get("/compare/latest", {
      params: {
        indicator,
        countries: countries?.join(","),
      },
    })
    .then((r) => r.data);
