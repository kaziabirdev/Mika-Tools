import { useMemo, useState } from 'react';
import { Chips } from '../../components/texttool';

const CODES: [number, string, string][] = [
  [100, 'Continue', 'Server received headers; client should send the body.'],
  [101, 'Switching Protocols', 'Protocol upgrade accepted (e.g. WebSocket).'],
  [200, 'OK', 'Request succeeded.'],
  [201, 'Created', 'Resource created, often with a Location header.'],
  [202, 'Accepted', 'Queued for processing, not finished yet.'],
  [204, 'No Content', 'Success with an empty response body.'],
  [206, 'Partial Content', 'Range request fulfilled (resumable downloads, media).'],
  [301, 'Moved Permanently', 'Permanent redirect; update bookmarks and indexes.'],
  [302, 'Found', 'Temporary redirect; method may change to GET.'],
  [303, 'See Other', 'Redirect to a GET on another URL (post/redirect/get).'],
  [304, 'Not Modified', 'Cached copy is still valid (ETag / If-Modified-Since).'],
  [307, 'Temporary Redirect', 'Temporary redirect that preserves method and body.'],
  [308, 'Permanent Redirect', 'Permanent redirect that preserves method and body.'],
  [400, 'Bad Request', 'Malformed request syntax or invalid parameters.'],
  [401, 'Unauthorized', 'Authentication required or credentials rejected.'],
  [403, 'Forbidden', 'Server understood but refuses; re-authenticating will not help.'],
  [404, 'Not Found', 'No resource at this URL (or hidden for security).'],
  [405, 'Method Not Allowed', 'HTTP method not supported here; see Allow header.'],
  [406, 'Not Acceptable', 'No representation matches the Accept headers.'],
  [408, 'Request Timeout', 'Client took too long to send the request.'],
  [409, 'Conflict', 'State conflict, e.g. editing a stale version.'],
  [410, 'Gone', 'Resource permanently removed on purpose.'],
  [411, 'Length Required', 'Content-Length header is required.'],
  [413, 'Content Too Large', 'Request body exceeds the server limit.'],
  [414, 'URI Too Long', 'URL exceeds the server limit.'],
  [415, 'Unsupported Media Type', 'Content-Type not accepted by this endpoint.'],
  [416, 'Range Not Satisfiable', 'Requested byte range is outside the resource.'],
  [418, "I'm a teapot", 'April Fools joke code; sometimes used as a generic refusal.'],
  [422, 'Unprocessable Content', 'Well-formed but semantically invalid (validation errors).'],
  [425, 'Too Early', 'Server unwilling to process a possibly replayed request.'],
  [426, 'Upgrade Required', 'Client must switch protocols (e.g. to TLS).'],
  [428, 'Precondition Required', 'Conditional headers (If-Match) are required.'],
  [429, 'Too Many Requests', 'Rate limited; honour the Retry-After header.'],
  [431, 'Request Header Fields Too Large', 'Headers exceed the server limit.'],
  [451, 'Unavailable For Legal Reasons', 'Blocked for legal reasons (censorship, takedown).'],
  [500, 'Internal Server Error', 'Generic server failure.'],
  [501, 'Not Implemented', 'Server does not support the requested functionality.'],
  [502, 'Bad Gateway', 'Upstream server returned an invalid response.'],
  [503, 'Service Unavailable', 'Overloaded or down for maintenance; retry later.'],
  [504, 'Gateway Timeout', 'Upstream server did not respond in time.'],
  [507, 'Insufficient Storage', 'Server cannot store the representation (WebDAV).'],
  [511, 'Network Authentication Required', 'Captive portal login required.'],
];

const CLASSES = [
  { id: 'all', label: 'All' }, { id: '1', label: '1xx Info' }, { id: '2', label: '2xx Success' },
  { id: '3', label: '3xx Redirect' }, { id: '4', label: '4xx Client error' },
  { id: '5', label: '5xx Server error' },
] as const;

export default function HttpStatusLookup() {
  const [query, setQuery] = useState('404');
  const [cls, setCls] = useState<(typeof CLASSES)[number]['id']>('all');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CODES.filter(([code, name, desc]) =>
      (cls === 'all' || String(code).startsWith(cls)) &&
      (!q || String(code).includes(q) || name.toLowerCase().includes(q) ||
        desc.toLowerCase().includes(q)));
  }, [query, cls]);

  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div>
          <label htmlFor="http-q" className="label">Search by code or keyword</label>
          <input id="http-q" className="input" value={query} placeholder="404, redirect, rate…"
            onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Chips label="Class" value={cls} onChange={setCls}
          options={CLASSES.map((c) => ({ id: c.id, label: c.label }))} />
      </div>
      <div className="panel overflow-x-auto">
        <span className="label">{rows.length} status codes</span>
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-neutral-200 dark:border-neutral-800">
            <th className="py-2 pr-3 font-semibold">Code</th>
            <th className="py-2 pr-3 font-semibold">Name</th>
            <th className="py-2 font-semibold">Meaning</th>
          </tr></thead>
          <tbody>
            {rows.map(([code, name, desc]) => (
              <tr key={code} className="border-b border-neutral-100 dark:border-neutral-800/60">
                <td className="py-2 pr-3 font-mono font-bold">{code}</td>
                <td className="py-2 pr-3 font-medium">{name}</td>
                <td className="py-2 opacity-80">{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="py-4 text-sm opacity-70">No status code matches.</p>}
      </div>
      <p className="text-sm opacity-70">
        Reference of commonly used codes from RFC 9110 and related standards. 418 is a joke code
        kept for fun; a few rarely used codes are omitted.
      </p>
    </div>
  );
}
