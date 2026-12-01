import { useEffect, useState } from 'react';
import { getSurveyResults } from '../api.js';
import BarList from './BarList.jsx';
import '../surveyAnalytics.css';
import '../surveyCharts.css';

const NO_FILTERS = { from: '', to: '', service: '' };

const SurveyCharts = () => {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [results, setResults] = useState(null);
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

    getSurveyResults(filters)
      .then((data) => {
        if (!ignore) setResults(data);
      })
      .catch((e) => {
        if (ignore) return;
        setResults(null);
        setError(e.message || 'Unable to load the survey results.');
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
    <section className="survey-charts">
      <h2>Survey result charts</h2>
      <p className="sub">How the clients answered the Citizen's Charter and service quality questions.</p>

      <div className="survey-filters">
        <label>
          From
          <input type="date" value={filters.from} onChange={(e) => changeFilter('from', e.target.value)} />
        </label>

        <label>
          To
          <input type="date" value={filters.to} onChange={(e) => changeFilter('to', e.target.value)} />
        </label>

        <label>
          Service
          <select value={filters.service} onChange={(e) => changeFilter('service', e.target.value)}>
            <option value="">All services</option>
            {(results?.serviceOptions || []).map((service) => (
              <option key={service} value={service}>{service}</option>
            ))}
          </select>
        </label>

        <button type="button" className="btn btn-light btn-sm" onClick={() => setFilters(NO_FILTERS)}>
          Clear filters
        </button>
      </div>

      {badRange && <div className="alert" role="alert">The start date must not be later than the end date.</div>}

      {error && (
        <div className="alert" role="alert">
          {error}
          <button type="button" className="analytics-retry" onClick={() => setTries(tries + 1)}>
            Try again
          </button>
        </div>
      )}

      {loading && !results && <div className="card analytics-state">Loading survey results...</div>}

      {results && results.respondents === 0 && (
        <div className="card analytics-state">
          <strong>No survey responses found.</strong>
          <p>Try a different period or service.</p>
        </div>
      )}

      {results && results.respondents > 0 && (
        <div className={loading ? 'analytics-refreshing' : ''}>
          <p className="analytics-range"><strong>{results.respondents}</strong> respondent(s)</p>

          <div className="card chart-card">
            <h3>CC1: Awareness of the Citizen's Charter</h3>
            <BarList items={results.citizensCharter.cc1} />
          </div>

          <div className="card chart-card">
            <h3>CC2: Visibility of the Citizen's Charter</h3>
            <BarList items={results.citizensCharter.cc2} />
          </div>

          <div className="card chart-card">
            <h3>CC3: Helpfulness of the Citizen's Charter</h3>
            <BarList items={results.citizensCharter.cc3} />
          </div>

          <div className="card chart-card">
            <h3>Service quality ratings (SQD0 to SQD8)</h3>

            <div className="stack-legend">
              {results.scale.map((name, index) => (
                <span key={name}>
                  <i className={`stack-dot stack-${index}`} />
                  {name}
                </span>
              ))}
            </div>

            <div className="analytics-table-wrap">
              <table className="analytics-table sqd-table">
                <thead>
                  <tr>
                    <th>Question</th>
                    {results.scale.map((name) => <th key={name}>{name}</th>)}
                    <th>Distribution</th>
                  </tr>
                </thead>

                <tbody>
                  {results.ratings.map((rating) => {
                    const total = rating.counts.reduce((sum, count) => sum + count, 0);

                    return (
                      <tr key={rating.id}>
                        <td><strong>{rating.id}</strong></td>
                        {rating.counts.map((count, index) => <td key={index}>{count}</td>)}
                        <td>
                          <div className="stack-bar">
                            {rating.counts.map((count, index) => count > 0 && (
                              <span
                                key={index}
                                className={`stack-part stack-${index}`}
                                style={{ width: `${(count / total) * 100}%` }}
                                title={`${rating.id} ${results.scale[index]}: ${count} (${Math.round((count / total) * 100)}%)`}
                              />
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="chart-grid">
            <div className="card chart-card">
              <h3>Client type</h3>
              <BarList items={results.profile.clientTypes} />
            </div>
            <div className="card chart-card">
              <h3>Sex</h3>
              <BarList items={results.profile.sexes} />
            </div>
            <div className="card chart-card">
              <h3>Age group</h3>
              <BarList items={results.profile.ageGroups} />
            </div>
            <div className="card chart-card">
              <h3>Region</h3>
              <BarList items={results.profile.regions} />
            </div>
          </div>

          <div className="card chart-card">
            <h3>Service availed</h3>
            <BarList items={results.profile.services} />
          </div>
        </div>
      )}
    </section>
  );
};

export default SurveyCharts;
