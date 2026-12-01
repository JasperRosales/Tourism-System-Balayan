import * as surveyAnalyticsService from '../Services/surveyAnalyticsService.js';

export const getSurveySummary = async (req, res) => {
  const { from, to, service } = req.query;

  try {
    const summary = await surveyAnalyticsService.getSurveySummary({ from, to, service });
    res.status(200).json(summary);
  } catch (e) {
    console.log(e);
    res.status(e.status || 500).json({
      message: e.status ? e.message : 'Unable to calculate the survey summary.',
    });
  }
};
