// load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Trend } from 'k6/metrics';

const statusCounter = new Counter('status_codes');
const okDuration = new Trend('ok_duration', true); // 200s only

const baseUrl = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const formSlug = __ENV.FORM_SLUG;
if (!formSlug) throw new Error('FORM_SLUG must be set to an active public form slug.');

const submissionData = __ENV.SUBMISSION_JSON
    ? JSON.parse(__ENV.SUBMISSION_JSON)
    : { your_name: 'Load Test' };
if (!submissionData || typeof submissionData !== 'object' || Array.isArray(submissionData)) {
    throw new Error('SUBMISSION_JSON must be a JSON object matching the form fields.');
}

const endpoint = `${baseUrl}/f/${encodeURIComponent(formSlug)}`;
http.setResponseCallback(http.expectedStatuses(200, 429));

// One steady scenario per load level, run back to back
const LEVELS = [1, 10, 25, 50, 100];
const HOLD = 60;  // seconds per level
const GAP = 10;   // pause so slow requests from one level don't bleed into the next

const scenarios = {};
const thresholds = {
    http_req_failed: ['rate<0.01'],
    // these force the per-status counts to print in the summary
    'status_codes{status:200}': ['count>=0'],
    'status_codes{status:429}': ['count>=0'],
    'status_codes{status:500}': ['count<1'],
    'status_codes{status:0}': ['count<1'], // timeouts / connection errors
};

LEVELS.forEach((vus, i) => {
    const name = `vu${vus}`;
    scenarios[name] = {
        executor: 'constant-vus',
        vus,
        duration: `${HOLD}s`,
        startTime: `${i * (HOLD + GAP)}s`,
        gracefulStop: '10s',
    };
    thresholds[`ok_duration{scenario:${name}}`] = ['p(95)<500'];
});

export const options = { scenarios, thresholds };

export default function () {
    const res = http.post(endpoint, JSON.stringify(submissionData), {
        headers: { 'Content-Type': 'application/json' },
    });

    statusCounter.add(1, { status: String(res.status) });
    if (res.status === 200) okDuration.add(res.timings.duration);

    check(res, { 'status is 200 or 429': (r) => r.status === 200 || r.status === 429 });

    if (res.status !== 200 && res.status !== 429) {
        console.log(`status=${res.status} dur=${res.timings.duration} body=${String(res.body).slice(0, 150)}`);
    }
    sleep(1);
}