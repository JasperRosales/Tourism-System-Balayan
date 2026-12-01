import * as surveyAnalyticsModel from '../Models/surveyAnalyticsModel.js';

const NOT_APPLICABLE = 5;
const FAVORABLE = [3, 4]; 

const toScore = (value) => value + 1;

const round = (number, decimals) => Number(number.toFixed(decimals));

const isDate = (text) =>
  /^\d{4}-\d{2}-\d{2}$/.test(text) &&
  !Number.isNaN(Date.parse(text)) &&
  new Date(text).toISOString().slice(0, 10) === text;

const badRequest = (message) => {
  const err = new Error(message);
  err.status = 400;
  return err;
};

export const getSurveySummary = async ({ from, to, service }) => {
  if (from && !isDate(from)) throw badRequest('Invalid start date. Use the format YYYY-MM-DD.');
  if (to && !isDate(to)) throw badRequest('Invalid end date. Use the format YYYY-MM-DD.');
  if (from && to && from > to) throw badRequest('The start date must not be later than the end date.');

  const responses = await surveyAnalyticsModel.fetchRatings(from, to, service);
  const services = await surveyAnalyticsModel.fetchServices();

  const questions = [];
  let allAnswers = 0;
  let allScore = 0;
  let allFavorable = 0;

  // SQD0 hanggang SQD8
  for (let i = 0; i <= 8; i++) {
    let answers = 0;
    let score = 0;
    let favorable = 0;

    for (const response of responses) {
      const value = response[`sqd${i}`];

      if (value === NOT_APPLICABLE) continue; 

      answers++;
      score += toScore(value);
      if (FAVORABLE.includes(value)) favorable++;
    }

    questions.push({
      id: `SQD${i}`,
      answers,
      average: answers ? round(score / answers, 2) : null,
      favorable,
      favorablePercent: answers ? round((favorable / answers) * 100, 1) : null,
    });

    allAnswers += answers;
    allScore += score;
    allFavorable += favorable;
  }

  
  const overall = {
    answers: allAnswers,
    average: allAnswers ? round(allScore / allAnswers, 2) : null,
    favorablePercent: allAnswers ? round((allFavorable / allAnswers) * 100, 1) : null,
  };

  return {
    respondents: responses.length,
    services,
    overall,
    questions,
  };
};
