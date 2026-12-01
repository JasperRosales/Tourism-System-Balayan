import { useEffect, useState } from 'react';
import { getSurveySummary } from '../api.js';
import { SQD } from '../surveyData.js';
import '../surveyAnalytics.css';

const NO_FILTERS = { from: '', to: '', service: '' };

const SurveySummary = () => {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tries, setTries] = useState(0);

  const badRange = filters.from && filters.to && filters.from > filters.to;

  useEffect(() => {
    if (badRange) {
      setLoading(false);
      return;
    }

    let ignore = false;
    setLoading(true);
    setError('');

    getSurveySummary(filters)
      .then((data) => {
        if (!ignore) setSummary(data);
      })
      .catch((e) => {
        if (ignore) return;
        setSummary(null);
        setError(e.message || 'Unable to load the survey summary.');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [filters, badRange, tries]);

  const changeFilter = (name, value) => {
    setFilters({ ...filters, [name]: value });
  };

  return (
    <section className="survey-summary">
      <h2>Client satisfaction summary</h2>
      <p className="sub">Based on the answers to SQD0 to SQD8. "N/A" answers are not counted.</p>

      <div className="survey-filters">
        <label>
          From
          <input
            type="date"
            value={filters.from}
            onChange={(e) => changeFilter('from', e.target.value)}
          />
        </label>

        <label>
          To
          <input
            type="date"
            value={filters.to}
            onChange={(e) => changeFilter('to', e.target.value)}
          />
        </label>

        <label>
          Service
          <select value={filters.service} onChange={(e) => changeFilter('service', e.target.value)}>
            <option value="">All services</option>
            {(summary?.services || []).map((service) => (
              <option key={service} value={service}>{service}</option>
            ))}
          </select>
        </label>

        <button type="button" className="btn btn-light btn-sm" onClick={() => setFilters(NO_FILTERS)}>
          Clear filters
        </button>
      </div>

      {badRange && (
        <div className="alert" role="alert">The start date must not be later than the end date.</div>
      )}

      {error && (
        <div className="alert" role="alert">
          {error}
          <button type="button" className="analytics-retry" onClick={() => setTries(tries + 1)}>
            Try again
          </button>
        </div>
      )}

      {loading && !summary && <div className="card analytics-state">Loading survey summary...</div>}

      {summary && summary.respondents === 0 && (
        <div className="card analytics-state">
          <strong>No survey responses found.</strong>
          <p>Try a different period or service.</p>
        </div>
      )}

      {summary && summary.respondents > 0 && (
        <div className={loading ? 'analytics-refreshing' : ''}>
          <div className="analytics-cards">
            <div className="analytics-card tone-completed">
              <small>Respondents</small>
              <strong>{summary.respondents}</strong>
            </div>

            <div className="analytics-card tone-confirmed">
              <small>Overall satisfaction score</small>
              <strong>
                {summary.overall.average === null ? '—' : `${summary.overall.average.toFixed(2)} / 5`}
              </strong>
            </div>

            <div className="analytics-card tone-pending">
              <small>Overall favorable answers</small>
              <strong>
                {summary.overall.favorablePercent === null ? '—' : `${summary.overall.favorablePercent}%`}
              </strong>
            </div>
          </div>

          <div className="card">
            <div className="analytics-table-wrap">
              <table className="analytics-table survey-table">
                <thead>
                  <tr>
                    <th>Question</th>
                    <th>Answers</th>
                    <th>Average (1-5)</th>
                    <th>Favorable</th>
                  </tr>
                </thead>

                <tbody>
                  {summary.questions.map((question, index) => (
                    <tr key={question.id}>
                      <td>
                        <strong>{question.id}</strong>
                        <span className="survey-question">{SQD[index]}</span>
                      </td>
                      <td>{question.answers}</td>
                      <td>{question.average === null ? '—' : question.average.toFixed(2)}</td>
                      <td>
                        {question.favorablePercent === null ? '—' : (
                          <div className="survey-favorable">
                            <span className="survey-bar">
                              <span style={{ width: `${question.favorablePercent}%` }} />
                            </span>
                            {question.favorablePercent}%
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <small className="analytics-note">
              Favorable means Agree or Strongly Agree. Average: Strongly Disagree = 1 up to Strongly Agree = 5.
            </small>
          </div>
        </div>
      )}
    </section>
  );
};

export default SurveySummary;
