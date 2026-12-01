import * as surveySuggestionModel from '../Models/surveySuggestionModel.js';

const isDate = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text));

const badRequest = (message) => {
  const err = new Error(message);
  err.status = 400;
  return err;
};

export const getSuggestions = async ({ from, to, search }) => {
  if (from && !isDate(from)) throw badRequest('Invalid start date. Use the format YYYY-MM-DD.');
  if (to && !isDate(to)) throw badRequest('Invalid end date. Use the format YYYY-MM-DD.');
  if (from && to && from > to) throw badRequest('The start date must not be later than the end date.');

  const suggestions = await surveySuggestionModel.fetchSuggestions(from, to, search?.trim());

  return {
    total: suggestions.length,
    suggestions,
  };
};
