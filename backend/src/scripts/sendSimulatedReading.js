const [meterId, recordedAt, value] = process.argv.slice(2);
const token = process.env.SPARK_WATCH_SIMULATOR_TOKEN;
const apiBase = process.env.SPARK_WATCH_API_BASE_URL ?? 'http://127.0.0.1:8000/api/v1';
const readingValue = Number(value);

if (!token || !meterId || !recordedAt || !value?.trim() || !Number.isFinite(readingValue) || readingValue < 0) {
  console.error('Set SPARK_WATCH_SIMULATOR_TOKEN and pass meter-id, ISO timestamp, and cumulative value.');
  process.exitCode = 1;
} else {
  try {
    const response = await fetch(apiBase.replace(/\/+$/, '') + '/readings', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        meter_id: meterId,
        reading_value: readingValue,
        recorded_at: recordedAt,
        source: 'simulator',
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error?.message ?? 'HTTP ' + response.status);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Simulator submission failed. ' + error.message);
    process.exitCode = 1;
  }
}
